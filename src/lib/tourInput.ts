// Cleans up a tour sent from the editor before it is saved.
import { THEMES } from "./themes";
import type { IconName, Tour, TourStep } from "./types";

const ICONS: IconName[] = [
  "chandelier", "lock", "sun", "floor", "fire", "stairs", "stairs-down", "door", "sofa", "dining", "kitchen", "bed", "bath", "tree", "star",
];
const HEX = /^#[0-9a-fA-F]{6}$/;

function str(v: unknown, max: number, fallback = ""): string {
  return typeof v === "string" ? v.trim().slice(0, max) : fallback;
}
function color(v: unknown, fallback: string): string {
  return typeof v === "string" && HEX.test(v) ? v.toUpperCase() : fallback;
}
function icon(v: unknown): IconName {
  return ICONS.includes(v as IconName) ? (v as IconName) : "star";
}
function id(v: unknown, i: number): string {
  const s = str(v, 40);
  return /^[A-Za-z0-9_-]+$/.test(s) ? s : `s${i}_${Math.random().toString(36).slice(2, 8)}`;
}

function step(raw: Record<string, unknown>, i: number): TourStep | null {
  if (raw.type === "card") {
    return {
      type: "card", id: id(raw.id, i), point: str(raw.point, 60, "Room"), title: str(raw.title, 60, "Feature"),
      body: str(raw.body, 400), icon: icon(raw.icon), color: color(raw.color, "#3B10F0"), ink: color(raw.ink, "#FFFFFF"),
      bg: color(raw.bg, "#F7C748"),
    };
  }
  if (raw.type === "move") {
    const destination = str(raw.destination, 40);
    return { type: "move", id: id(raw.id, i), ...(destination ? { destination } : {}), title: str(raw.title, 60, "Head this way"), question: str(raw.question, 80, "Did you make it yet?"), icon: icon(raw.icon), bg: color(raw.bg, "#58C9C9") };
  }
  if (raw.type === "prompt") {
    return { type: "prompt", id: id(raw.id, i), title: str(raw.title, 120), subtitle: str(raw.subtitle, 160), bg: color(raw.bg, "#F7C748") };
  }
  return null;
}

export function cleanTour(raw: Partial<Tour>, existing: Tour): Tour {
  const steps = Array.isArray(raw.steps)
    ? raw.steps.slice(0, 60).map((s, i) => step((s ?? {}) as unknown as Record<string, unknown>, i)).filter((s): s is TourStep => !!s)
    : existing.steps;
  const r = (raw.rules ?? {}) as Partial<Tour["rules"]>;
  const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);
  const minutes = Number(raw.windowMinutes);
  return {
    ...existing,
    address: str(raw.address, 120, existing.address) || existing.address,
    agentName: str(raw.agentName, 60, existing.agentName) || existing.agentName,
    agentPhone: typeof raw.agentPhone === "string" ? raw.agentPhone.replace(/[^\d+]/g, "").slice(0, 16) : existing.agentPhone,
    brokerage: str(raw.brokerage, 80, existing.brokerage),
    doorCode: str(raw.doorCode, 20, existing.doorCode),
    windowMinutes: Number.isFinite(minutes) ? Math.max(10, Math.min(240, Math.round(minutes))) : existing.windowMinutes,
    active: bool(raw.active, existing.active),
    themeId: THEMES.some((t) => t.id === raw.themeId) ? raw.themeId : existing.themeId ?? "original",
    rules: {
      requirePhoneVerification: bool(r.requirePhoneVerification, existing.rules.requirePhoneVerification),
      requirePhotoId: bool(r.requirePhotoId, existing.rules.requirePhotoId),
      approveEachVisitor: bool(r.approveEachVisitor, existing.rules.approveEachVisitor),
      alertOnStartAndCheckout: bool(r.alertOnStartAndCheckout, existing.rules.alertOnStartAndCheckout),
    },
    steps,
  };
}
