import { describe, expect, it } from "vitest";
import { demoTour } from "@/lib/seed";
import { cleanTour } from "@/lib/tourInput";
import {
  applyExpiry, approve, canSeeDoorCode, checkOut, createVisit, decline, endByAgent, normalizePhone,
  publicTour, publicVisit, resendCode, sanitizeFeedback, setStep, startTour, verifyCode, MAX_CODE_ATTEMPTS,
} from "@/lib/visits";

const person = { name: "Jordan P.", email: "j@example.com", phone: "+18015550134", visitorType: "buyer" as const };
const t0 = new Date("2026-12-17T20:00:00Z");
const later = (min: number) => new Date(t0.getTime() + min * 60_000);

describe("visit flow", () => {
  it("goes from arrival to check-out", () => {
    const tour = demoTour();
    let v = createVisit(tour, person, "123456", t0);
    expect(v.status).toBe("verifying");
    expect(publicVisit(tour, v, t0).doorCode).toBeNull();

    const r = verifyCode(tour, v, "123456", t0);
    expect(r.ok).toBe(true);
    v = r.visit;
    expect(v.status).toBe("pending");
    expect(publicVisit(tour, v, t0).doorCode).toBeNull();

    v = approve(tour, v, later(1));
    expect(v.status).toBe("approved");
    expect(publicVisit(tour, v, later(2)).doorCode).toBe("4812");

    v = startTour(tour, v, later(3));
    expect(v.status).toBe("touring");
    v = setStep(tour, v, 2, later(5));
    expect(v.events.at(-1)?.text).toBe("Moved to Living Room");

    v = checkOut(tour, v, sanitizeFeedback({ homeRating: 9, tourRating: 4, standout: "Light" }), later(20));
    expect(v.status).toBe("checked_out");
    expect(v.feedback?.homeRating).toBe(5);
    expect(publicVisit(tour, v, later(21)).doorCode).toBeNull();
  });

  it("only mentions the code and locking up when the tour has a door code", () => {
    for (const [doorCode, approved, out] of [
      ["4812", "Approved, door code sent", "Checked out, confirmed doors and lights"],
      [" ", "Approved", "Checked out"],
    ]) {
      const tour = { ...demoTour(), doorCode };
      let v = approve(tour, verifyCode(tour, createVisit(tour, person, "123456", t0), "123456", t0).visit, t0);
      expect(v.events.at(-1)?.text).toBe(approved);
      v = checkOut(tour, startTour(tour, v, t0), sanitizeFeedback({}), later(5));
      expect(v.events.at(-1)?.text).toBe(out);
      expect(publicTour(tour).usesDoorCode).toBe(doorCode === "4812");
    }
  });

  it("locks out after too many wrong codes", () => {
    const tour = demoTour();
    let v = createVisit(tour, person, "123456", t0);
    for (let i = 0; i < MAX_CODE_ATTEMPTS; i++) v = verifyCode(tour, v, "000000", t0).visit;
    const r = verifyCode(tour, v, "123456", t0);
    expect(r.ok).toBe(false);
    expect(v.status).toBe("verifying");
  });

  it("limits how many codes can be re-sent", () => {
    const tour = demoTour();
    let v = createVisit(tour, person, "111111", t0);
    v = resendCode(v, "222222", t0)!;
    v = resendCode(v, "333333", t0)!;
    expect(resendCode(v, "444444", t0)).toBeNull();
    expect(verifyCode(tour, v, "333333", t0).ok).toBe(true);
  });

  it("skips approval when the agent turned it off", () => {
    const tour = demoTour();
    tour.rules.approveEachVisitor = false;
    const v = verifyCode(tour, createVisit(tour, person, "123456", t0), "123456", t0).visit;
    expect(v.status).toBe("approved");
  });

  it("hides the door code after the window ends", () => {
    const tour = demoTour();
    let v = verifyCode(tour, createVisit(tour, person, "123456", t0), "123456", t0).visit;
    v = approve(tour, v, t0);
    expect(canSeeDoorCode(v, later(44))).toBe(true);
    expect(canSeeDoorCode(v, later(46))).toBe(false);
    const expired = applyExpiry(v, later(46));
    expect(expired.status).toBe("expired");
  });

  it("lets the agent decline or end a visit", () => {
    const tour = demoTour();
    const pending = verifyCode(tour, createVisit(tour, person, "123456", t0), "123456", t0).visit;
    expect(decline(pending, t0).status).toBe("declined");
    const touring = startTour(tour, approve(tour, pending, t0), t0);
    const ended = endByAgent(touring, later(5));
    expect(ended.status).toBe("ended");
    expect(canSeeDoorCode(ended, later(6))).toBe(false);
  });
});

describe("privacy", () => {
  it("never sends the door code or agent phone in the public tour", () => {
    const tour = { ...demoTour(), agentPhone: "+18015550000" };
    const json = JSON.stringify(publicTour(tour));
    expect(json).not.toContain("4812");
    expect(json).not.toContain("+18015550000");
  });
});

describe("helpers", () => {
  it("normalizes US phone numbers", () => {
    expect(normalizePhone("(801) 555-0134")).toBe("+18015550134");
    expect(normalizePhone("1-801-555-0134")).toBe("+18015550134");
    expect(normalizePhone("555")).toBeNull();
  });

  it("cleans tour edits", () => {
    const base = demoTour();
    const t = cleanTour({ windowMinutes: 9999, steps: [{ type: "card", title: "<b>x</b>", color: "red" } as never] }, base);
    expect(t.windowMinutes).toBe(240);
    expect(t.steps).toHaveLength(1);
    expect(t.steps[0].type === "card" && t.steps[0].color).toBe("#3B10F0");
    expect(t.doorCode).toBe(base.doorCode);
  });

  it("keeps where a direction card sends the visitor", () => {
    const t = cleanTour({ steps: [{ type: "move", id: "m9", destination: "Kitchen", title: "Head to the kitchen", question: "Here yet?", icon: "kitchen", bg: "#F2481F" }] }, demoTour());
    expect(t.steps[0]).toMatchObject({ type: "move", destination: "Kitchen", icon: "kitchen" });
  });
});
