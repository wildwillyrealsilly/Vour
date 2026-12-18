// Ready-made "go somewhere" cards the agent can drop into a tour.
import type { IconName, MoveStep } from "./types";

export interface Destination {
  /** Shown to the agent and used in the visitor's "Next up: ..." label. */
  name: string;
  /** Headline on the visitor's screen. */
  title: string;
  icon: IconName;
  bg: string;
}

export const DIRECTIONS: Destination[] = [
  { name: "Upstairs", title: "Head upstairs", icon: "stairs", bg: "#58C9C9" },
  { name: "Downstairs", title: "Head downstairs", icon: "stairs-down", bg: "#2A5BF5" },
  { name: "Outside", title: "Head outside", icon: "door", bg: "#5BD66B" },
];

export const ROOMS: Destination[] = [
  { name: "Living Room", title: "Head to the living room", icon: "sofa", bg: "#8E1BEF" },
  { name: "Kitchen", title: "Head to the kitchen", icon: "kitchen", bg: "#F2481F" },
  { name: "Dining Room", title: "Head to the dining room", icon: "dining", bg: "#EE9A4A" },
  { name: "Master Bedroom", title: "Head to the master bedroom", icon: "bed", bg: "#3B10F0" },
  { name: "Bathroom", title: "Head to the bathroom", icon: "bath", bg: "#2EC4B6" },
];

/** Icons that make sense on a "go somewhere" card. */
export const MOVE_ICONS: IconName[] = ["stairs", "stairs-down", "door", "sofa", "kitchen", "dining", "bed", "bath", "tree", "star"];

export function customRoom(name: string): Destination {
  const clean = name.trim() || "Next room";
  return { name: clean, title: `Head to the ${clean.toLowerCase()}`, icon: "star", bg: "#D9531E" };
}

export function moveStepFor(d: Destination, id: string): MoveStep {
  return { type: "move", id, destination: d.name, title: d.title, question: "Did you make it yet?", icon: d.icon, bg: d.bg };
}
