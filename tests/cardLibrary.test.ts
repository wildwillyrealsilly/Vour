import { describe, expect, it } from "vitest";
import { CARD_LIBRARY, POPULAR, searchCards, searchRooms } from "@/lib/cardLibrary";
import { ROOMS } from "@/lib/destinations";
import { demoTour } from "@/lib/seed";
import { cleanTour } from "@/lib/tourInput";

const labels = (q: string) => searchCards(q).map((c) => c.label);

describe("card library", () => {
  it("has no card that stands for a room", () => {
    const rooms = new Set([...ROOMS.map((r) => r.name.toLowerCase()), "yard"]);
    expect(CARD_LIBRARY.filter((c) => rooms.has(c.label.toLowerCase()))).toEqual([]);
  });

  it("has unique titles and every popular card exists", () => {
    const all = CARD_LIBRARY.map((c) => c.label);
    expect(new Set(all).size).toBe(all.length);
    expect(POPULAR.filter((p) => !all.includes(p))).toEqual([]);
  });

  it("survives saving with its text and icon intact", () => {
    // A tour holds at most 60 cards, so check the library in two overlapping halves.
    for (const cards of [CARD_LIBRARY.slice(0, 60), CARD_LIBRARY.slice(-60)]) {
    const steps = cards.map((c, i) => ({
      type: "card" as const, id: `x${i}`, point: "Kitchen", title: c.label, body: c.body, icon: c.icon, color: "#000000", ink: "#FFFFFF", bg: "#FFFFFF",
    }));
    expect(cleanTour({ steps }, demoTour()).steps).toEqual(steps);
    }
  });
});

describe("card search", () => {
  it("finds cards by title, synonym and part of a word", () => {
    expect(labels("pool")[0]).toBe("Swimming Pool");
    expect(labels("bbq")).toContain("Outdoor Kitchen");
    expect(labels("counterto")).toContain("Quartz Countertops");
    expect(labels("  FLOORS ")).toEqual(labels("floor"));
  });

  it("needs every word to match", () => {
    expect(labels("quartz counter")).toEqual(["Quartz Countertops", "Quartzite Countertops"]);
    expect(labels("quartz spaceship")).toEqual([]);
    expect(labels("  ")).toEqual([]);
  });

  it("offers the room card when a room is typed", () => {
    expect(searchRooms("kitchen", ROOMS).map((r) => r.name)).toEqual(["Kitchen"]);
  });
});
