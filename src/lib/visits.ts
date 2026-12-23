// Pure rules for how a visit moves from arrival to check-out.
// Kept free of storage and network so they are easy to test.

import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { REACTIONS, type CardReaction, type Feedback, type Reaction, type Tour, type Visit, type VisitorType } from "./types";

export const MAX_CODE_ATTEMPTS = 5;

export function newId(prefix: string): string {
  return `${prefix}_${randomBytes(9).toString("base64url")}`;
}

export function hashCode(code: string): string {
  return createHash("sha256").update(code.trim()).digest("hex");
}

export function makeSmsCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) {
    return /^\+\d{8,15}$/.test(digits) ? digits : null;
  }
  const d = digits.replace(/\D/g, "");
  if (d.length === 10) return `+1${d}`;
  if (d.length === 11 && d.startsWith("1")) return `+${d}`;
  return null;
}

export function isEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

function log(visit: Visit, text: string, now: Date): Visit {
  return { ...visit, events: [...visit.events, { at: now.toISOString(), text }] };
}

export function createVisit(
  tour: Tour,
  input: { name: string; email: string; phone: string; visitorType: VisitorType },
  code: string,
  now = new Date(),
): Visit {
  const needsCode = tour.rules.requirePhoneVerification;
  const visit: Visit = {
    id: newId("v"),
    tourId: tour.id,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone,
    visitorType: input.visitorType,
    status: needsCode ? "verifying" : "pending",
    codeHash: needsCode ? hashCode(code) : null,
    codeAttempts: 0,
    visitorToken: randomBytes(18).toString("base64url"),
    createdAt: now.toISOString(),
    approvedAt: null,
    windowEndsAt: null,
    startedAt: null,
    endedAt: null,
    stepIndex: 0,
    helpRequestedAt: null,
    events: [],
    feedback: null,
  };
  const withLog = log(visit, "Arrived and requested entry", now);
  // If the agent doesn't approve each visitor, a verified visitor goes straight in.
  return needsCode ? withLog : afterVerified(tour, withLog, now);
}

function afterVerified(tour: Tour, visit: Visit, now: Date): Visit {
  const pending: Visit = { ...visit, status: "pending" };
  return tour.rules.approveEachVisitor ? pending : approve(tour, pending, now, "Approved automatically");
}

export type VerifyResult =
  | { ok: true; visit: Visit }
  | { ok: false; visit: Visit; reason: "wrong_code" | "too_many_attempts" | "not_waiting" };

export function verifyCode(tour: Tour, visit: Visit, code: string, now = new Date()): VerifyResult {
  if (visit.status !== "verifying" || !visit.codeHash) return { ok: false, visit, reason: "not_waiting" };
  if (visit.codeAttempts >= MAX_CODE_ATTEMPTS) return { ok: false, visit, reason: "too_many_attempts" };
  const a = Buffer.from(hashCode(code), "hex");
  const b = Buffer.from(visit.codeHash, "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    const next = { ...visit, codeAttempts: visit.codeAttempts + 1 };
    return {
      ok: false,
      visit: next,
      reason: next.codeAttempts >= MAX_CODE_ATTEMPTS ? "too_many_attempts" : "wrong_code",
    };
  }
  const verified = log({ ...visit, codeHash: null }, "Phone verified by text code", now);
  return { ok: true, visit: afterVerified(tour, verified, now) };
}

/** Visitors who let themselves in with a code also lock up. Without a code, that's up to whoever opened the home. */
export function usesDoorCode(tour: Tour): boolean {
  return tour.doorCode.trim() !== "";
}

export function approve(
  tour: Tour, visit: Visit, now = new Date(), note = usesDoorCode(tour) ? "Approved, door code sent" : "Approved",
): Visit {
  if (visit.status !== "pending") return visit;
  const ends = new Date(now.getTime() + tour.windowMinutes * 60_000);
  return log(
    { ...visit, status: "approved", approvedAt: now.toISOString(), windowEndsAt: ends.toISOString() },
    note,
    now,
  );
}

export function decline(visit: Visit, now = new Date()): Visit {
  if (visit.status !== "pending" && visit.status !== "verifying") return visit;
  return log({ ...visit, status: "declined", endedAt: now.toISOString() }, "Entry declined", now);
}

export function startTour(tour: Tour, visit: Visit, now = new Date()): Visit {
  if (visit.status !== "approved") return visit;
  const first = tour.steps[0];
  const where = first && first.type === "card" ? ` (${first.point})` : "";
  return log({ ...visit, status: "touring", startedAt: now.toISOString(), stepIndex: 0 }, `Started tour${where}`, now);
}

export function describeStep(tour: Tour, index: number): string {
  const step = tour.steps[index];
  if (!step) return "Wrapping up";
  if (step.type === "card") {
    const sameRoom = tour.steps.filter((s) => s.type === "card" && s.point === step.point);
    const n = sameRoom.indexOf(step) + 1;
    return `${step.point}, card ${n} of ${sameRoom.length}`;
  }
  return step.title;
}

export function setStep(tour: Tour, visit: Visit, index: number, now = new Date()): Visit {
  if (visit.status !== "touring") return visit;
  const clamped = Math.max(0, Math.min(index, tour.steps.length));
  if (clamped === visit.stepIndex) return visit;
  const prev = tour.steps[visit.stepIndex];
  const cur = tour.steps[clamped];
  const changedRoom =
    cur && cur.type === "card" && (!prev || prev.type !== "card" || prev.point !== cur.point);
  const next = { ...visit, stepIndex: clamped };
  return changedRoom ? log(next, `Moved to ${cur.point}`, now) : next;
}

/**
 * Replaces the visitor's card reactions with the full set their phone sent (card id -> reaction).
 * Sending the whole set each time means a lost request is fixed by the next one.
 */
export function setReactions(tour: Tour, visit: Visit, raw: unknown): Visit {
  if (visit.status !== "touring" && visit.status !== "approved") return visit;
  if (!raw || typeof raw !== "object") return visit;
  const sent = new Map(Object.entries(raw));
  const reactions = tour.steps.flatMap((s): CardReaction[] => {
    if (s.type !== "card") return [];
    const reaction = sent.get(s.id) as Reaction;
    return REACTIONS.includes(reaction) ? [{ cardId: s.id, point: s.point, title: s.title, reaction }] : [];
  });
  return { ...visit, reactions };
}

export function requestHelp(visit: Visit, now = new Date()): Visit {
  return log({ ...visit, helpRequestedAt: now.toISOString() }, "Tapped Need help", now);
}

export function checkOut(tour: Tour, visit: Visit, feedback: Feedback, now = new Date()): Visit {
  if (visit.status !== "touring" && visit.status !== "approved") return visit;
  return log(
    { ...visit, status: "checked_out", endedAt: now.toISOString(), feedback: sanitizeFeedback(feedback) },
    usesDoorCode(tour) ? "Checked out, confirmed doors and lights" : "Checked out",
    now,
  );
}

export function endByAgent(visit: Visit, now = new Date()): Visit {
  if (!isActive(visit)) return visit;
  return log({ ...visit, status: "ended", endedAt: now.toISOString() }, "You ended the tour", now);
}

export function isActive(visit: Visit): boolean {
  return ["verifying", "pending", "approved", "touring"].includes(visit.status);
}

/** Expires a visit whose window has run out. Call before reading a visit. */
export function applyExpiry(visit: Visit, now = new Date()): Visit {
  if ((visit.status === "approved" || visit.status === "touring") && visit.windowEndsAt) {
    if (now.getTime() > new Date(visit.windowEndsAt).getTime()) {
      return log({ ...visit, status: "expired", endedAt: now.toISOString() }, "Tour window ended", now);
    }
  }
  // Unverified or unapproved requests go stale after 2 hours.
  if (visit.status === "verifying" || visit.status === "pending") {
    if (now.getTime() - new Date(visit.createdAt).getTime() > 2 * 3600_000) {
      return log({ ...visit, status: "expired", endedAt: now.toISOString() }, "Request expired", now);
    }
  }
  return visit;
}

/** The door code is only ever revealed during an approved, unexpired window. */
export function canSeeDoorCode(visit: Visit, now = new Date()): boolean {
  if (visit.status !== "approved" && visit.status !== "touring") return false;
  if (!visit.windowEndsAt) return false;
  return now.getTime() <= new Date(visit.windowEndsAt).getTime();
}

function clampText(s: unknown, max = 2000): string {
  return typeof s === "string" ? s.slice(0, max) : "";
}

function clampRating(n: unknown): number {
  const v = typeof n === "number" ? Math.round(n) : 0;
  return Math.max(0, Math.min(5, v));
}

function triBool(v: unknown): boolean | null {
  return typeof v === "boolean" ? v : null;
}

export function sanitizeFeedback(raw: Partial<Feedback> | null | undefined): Feedback {
  const f = raw ?? {};
  return {
    homeRating: clampRating(f.homeRating),
    tourRating: clampRating(f.tourRating),
    standout: clampText(f.standout),
    sellerQuestions: clampText(f.sellerQuestions),
    couldBeBetter: clampText(f.couldBeBetter),
    hasRealtor: triBool(f.hasRealtor),
    wantsFollowUp: triBool(f.wantsFollowUp),
  };
}

/** What the visitor's browser is allowed to see about their own visit. */
export function publicVisit(tour: Tour, visit: Visit, now = new Date()) {
  return {
    id: visit.id,
    status: visit.status,
    name: visit.name,
    phoneLast4: visit.phone.slice(-4),
    windowEndsAt: visit.windowEndsAt,
    stepIndex: visit.stepIndex,
    doorCode: canSeeDoorCode(visit, now) ? tour.doorCode : null,
    // Same rule as the door code: lets a visitor inside call if a help request can't get through.
    agentPhone: canSeeDoorCode(visit, now) ? tour.agentPhone || null : null,
  };
}

export type PublicVisit = ReturnType<typeof publicVisit>;

/** Tour details safe to send to any visitor's browser (no door code, no agent phone). */
export function publicTour(tour: Tour) {
  return {
    id: tour.id,
    address: tour.address,
    agentName: tour.agentName,
    brokerage: tour.brokerage,
    windowMinutes: tour.windowMinutes,
    active: tour.active,
    themeId: tour.themeId ?? "original",
    requirePhoneVerification: tour.rules.requirePhoneVerification,
    requirePhotoId: tour.rules.requirePhotoId,
    // Whether there is a code, never the code itself.
    usesDoorCode: usesDoorCode(tour),
    steps: tour.steps,
  };
}

export type PublicTour = ReturnType<typeof publicTour>;

export const MAX_CODE_SENDS = 3;

export function codeSends(visit: Visit): number {
  return visit.events.filter((e) => e.text === "Arrived and requested entry" || e.text === "Code re-sent").length;
}

export function resendCode(visit: Visit, code: string, now = new Date()): Visit | null {
  if (visit.status !== "verifying" || codeSends(visit) >= MAX_CODE_SENDS) return null;
  return log({ ...visit, codeHash: hashCode(code), codeAttempts: 0 }, "Code re-sent", now);
}
