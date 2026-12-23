import { describe, expect, it } from "vitest";
import { buildRecap, recapText } from "@/lib/recap";
import { demoTour } from "@/lib/seed";
import { approve, checkOut, createVisit, publicVisit, sanitizeFeedback, setReactions, startTour, verifyCode } from "@/lib/visits";

const t0 = new Date("2026-12-17T20:00:00Z");
const later = (min: number) => new Date(t0.getTime() + min * 60_000);
const tour = { ...demoTour(), agentPhone: "+18015550000" };
const person = { name: "Jordan P.", email: "j@example.com", phone: "+18015550134", visitorType: "buyer" as const };
const pending = () => verifyCode(tour, createVisit(tour, person, "123456", t0), "123456", t0).visit;
const touring = () => startTour(tour, approve(tour, pending(), t0), t0);

describe("reactions", () => {
  it("saves known cards with their title and room, and ignores anything else", () => {
    const v = setReactions(tour, touring(), { c3: "love", c2: "question", c1: "hate", m1: "love", nope: "love" });
    expect(v.reactions).toEqual([
      { cardId: "c2", point: "Entryway", title: "Smart Home", reaction: "question" },
      { cardId: "c3", point: "Living Room", title: "Natural Light", reaction: "love" },
    ]);
  });

  it("lets a visitor undo, and keeps reactions when none are sent", () => {
    const v = setReactions(tour, touring(), { c3: "love" });
    expect(setReactions(tour, v, undefined)).toBe(v);
    expect(setReactions(tour, v, {}).reactions).toEqual([]);
  });

  it("only accepts them during a visit", () => {
    const waiting = pending();
    expect(setReactions(tour, waiting, { c3: "love" })).toBe(waiting);
    const done = checkOut(tour, touring(), sanitizeFeedback({}), later(5));
    expect(setReactions(tour, done, { c3: "love" })).toBe(done);
  });
});

describe("agent phone", () => {
  it("is only shared during an approved window", () => {
    expect(publicVisit(tour, pending(), t0).agentPhone).toBeNull();
    expect(publicVisit(tour, touring(), later(1)).agentPhone).toBe("+18015550000");
    expect(publicVisit(tour, touring(), later(46)).agentPhone).toBeNull();
  });
});

describe("recap", () => {
  it("lists favorites, questions and a clear top room", () => {
    const r = buildRecap(tour.steps, { c1: "love", c3: "love", c4: "love", c2: "question", c5: "pass" });
    expect(r.total).toBe(5);
    expect(r.loved.map((c) => c.id)).toEqual(["c1", "c3", "c4"]);
    expect(r.topRoom).toBe("Living Room");
    const text = recapText(tour.address, r, 4);
    expect(text).toContain("My rating: 4/5");
    expect(text).toContain("- Smart Home (Entryway)");
    expect(text).not.toContain("Gas Fireplace");
  });

  it("names no top room on a tie or with no favorites", () => {
    expect(buildRecap(tour.steps, { c1: "love", c3: "love" }).topRoom).toBeNull();
    expect(buildRecap(tour.steps, {}).topRoom).toBeNull();
  });
});
