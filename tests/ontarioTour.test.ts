import { describe, expect, it } from "vitest";
import { ontarioTour } from "@/lib/ontarioTour";
import { cleanTour } from "@/lib/tourInput";

const tour = ontarioTour();
const points = new Set(tour.steps.flatMap((s) => (s.type === "card" ? [s.point] : [])));

describe("1290 E Amaryllis Way sample tour", () => {
  it("visits every room on the floor plan", () => {
    for (const room of [
      "Entry", "Study", "Powder Room", "Family Room", "Dining Area", "Sunroom", "Covered Deck", "Kitchen", "Pantry", "Mudroom", "Garage",
      "Basement", "Upstairs Retreat", "Bedroom 2", "Bedroom 3", "Hall Bath", "Laundry Room", "Owner's Retreat", "Owner's Bath", "Walk-In Closet",
    ]) expect(points, room).toContain(room);
  });

  it("fits the editor's limits, so saving it changes nothing", () => {
    expect(cleanTour(tour, tour)).toEqual(tour);
    expect(new Set(tour.steps.map((s) => s.id)).size).toBe(tour.steps.length);
  });

  it("skipping the deck still leads to the kitchen", () => {
    const deck = tour.steps.findIndex((s) => s.id === "to-deck");
    expect(tour.steps.slice(deck + 1).find((s) => s.type === "move")?.id).toBe("to-kitchen");
  });

  it("can't be used to enter the real home", () => {
    expect(tour.active).toBe(false);
    expect(tour.doorCode).toBe("");
  });
});
