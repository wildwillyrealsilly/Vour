// Turns a visitor's one-tap reactions into the "Your tour, wrapped" recap.
// Pure functions, so they are easy to test.

import type { CardStep, Reaction, TourStep } from "./types";

/** What the visitor tapped, by card id. */
export type ReactionMap = Record<string, Reaction>;

export interface Recap {
  total: number;
  loved: CardStep[];
  questions: CardStep[];
  /** The room with the most loved cards, or null if there is no clear winner. */
  topRoom: string | null;
}

export function buildRecap(steps: TourStep[], reactions: ReactionMap): Recap {
  const cards = steps.filter((s): s is CardStep => s.type === "card");
  const loved = cards.filter((c) => reactions[c.id] === "love");
  const perRoom = new Map<string, number>();
  for (const c of loved) perRoom.set(c.point, (perRoom.get(c.point) ?? 0) + 1);
  const ranked = [...perRoom].sort((a, b) => b[1] - a[1]);
  const clear = ranked.length > 0 && (ranked.length === 1 || ranked[0][1] > ranked[1][1]);
  return {
    total: cards.length,
    loved,
    questions: cards.filter((c) => reactions[c.id] === "question"),
    topRoom: clear ? ranked[0][0] : null,
  };
}

/** Plain-text version for sharing or saving. */
export function recapText(address: string, recap: Recap, homeRating: number): string {
  const list = (cards: CardStep[]) => cards.map((c) => `- ${c.title} (${c.point})`).join("\n");
  return [
    `My tour of ${address}`,
    homeRating > 0 ? `My rating: ${homeRating}/5` : "",
    recap.loved.length ? `Loved:\n${list(recap.loved)}` : "",
    recap.questions.length ? `Questions about:\n${list(recap.questions)}` : "",
  ].filter(Boolean).join("\n\n");
}
