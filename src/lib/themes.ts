// Tour styles an agent can pick for a listing. Each one sets the colours, fonts and
// card shape the visitor sees. They are inspired by interior design styles that
// leading designers are working in right now (see docs/STYLES.md), so an agent can
// match the tour to the home: a warm organic-modern build, a moody townhouse, a
// beach house, and so on.

import type { TourStep } from "./types";

export type FontKey = "bricolage" | "fraunces" | "cormorant" | "josefin" | "playfair" | "dmserif" | "lato" | "dmsans" | "inter";

export interface Ink {
  bg: string;
  fg: string;
}

export interface Theme {
  id: string;
  name: string;
  /** One line for the agent: what the style feels like. */
  tagline: string;
  fonts: {
    heading: FontKey;
    body: FontKey;
    headingWeight: number;
    headingItalic?: boolean;
    /** Letter spacing for headlines, in em. */
    tracking: number;
    uppercase?: boolean;
  };
  card: {
    radius: number;
    /** 0 = cards sit straight, 1 = the playful Wrapped tilt. */
    tilt: number;
    shadow: boolean;
    /** Optional thin outline, e.g. a brass rule for the jewel style. */
    outline?: string;
  };
  /** Card faces, used in order and repeated. */
  cards: { color: string; ink: string }[];
  /** Screen colour behind each room's cards, one per room in order. */
  rooms: string[];
  /** Backgrounds for "go somewhere" screens. */
  moves: string[];
  /** Background for "imagine living here" prompts. */
  prompt: string;
  screens: {
    /** Welcome, waiting, check-out: the anchor colour of the style. */
    ground: Ink & { accent: string };
    /** Contact details and text-code screens. */
    form: Ink;
    /** "You're in" door code screen. */
    unlock: Ink;
    /** Ratings, feedback and follow-up questions. */
    wrap: [Ink, Ink, Ink];
    /** "Thanks for touring" screen. */
    finale: Ink & { accent: string };
  };
}

export const FONT_VARS: Record<FontKey, string> = {
  bricolage: "var(--font-bricolage)",
  fraunces: "var(--font-fraunces)",
  cormorant: "var(--font-cormorant)",
  josefin: "var(--font-josefin)",
  playfair: "var(--font-playfair)",
  dmserif: "var(--font-dmserif)",
  lato: "var(--font-lato)",
  dmsans: "var(--font-dmsans)",
  inter: "var(--font-inter)",
};

export const THEMES: Theme[] = [
  {
    id: "original",
    name: "Vour Original",
    tagline: "Loud, joyful Wrapped-style colour. Great for open houses.",
    fonts: { heading: "bricolage", body: "lato", headingWeight: 800, tracking: -0.02 },
    card: { radius: 22, tilt: 1, shadow: true },
    cards: [
      { color: "#3B10F0", ink: "#FFFFFF" },
      { color: "#EE9A4A", ink: "#000000" },
      { color: "#F7C748", ink: "#000000" },
      { color: "#2EF0F0", ink: "#000000" },
      { color: "#F21BEA", ink: "#000000" },
    ],
    rooms: ["#F7C748", "#8E1BEF", "#5BD66B", "#2A5BF5"],
    moves: ["#58C9C9", "#2A5BF5", "#5BD66B"],
    prompt: "#F7C748",
    screens: {
      ground: { bg: "#000000", fg: "#EFEBDA", accent: "#F2582A" },
      form: { bg: "#2F4A2B", fg: "#EFEBDA" },
      unlock: { bg: "#C2461A", fg: "#FFFFFF" },
      wrap: [{ bg: "#2EC4B6", fg: "#000000" }, { bg: "#2A5BF5", fg: "#FFFFFF" }, { bg: "#D93A12", fg: "#FFFFFF" }],
      finale: { bg: "#EFEBDA", fg: "#000000", accent: "#D9531E" },
    },
  },
  {
    id: "warm-earth",
    name: "Warm Earth",
    tagline: "Organic modern: terracotta, caramel, sage and plaster. Soft and welcoming.",
    fonts: { heading: "fraunces", body: "dmsans", headingWeight: 600, tracking: -0.01 },
    card: { radius: 28, tilt: 0.5, shadow: true },
    cards: [
      { color: "#B3532F", ink: "#FFF8EE" },
      { color: "#E2C896", ink: "#3A2A1C" },
      { color: "#8F9A72", ink: "#1F2416" },
      { color: "#C98E4F", ink: "#2B1D10" },
      { color: "#6B4A33", ink: "#FFF8EE" },
    ],
    rooms: ["#F3EBDD", "#D9C3A5", "#E7D9C4", "#CDBBA0"],
    moves: ["#8F9A72", "#B3532F", "#6B4A33"],
    prompt: "#C98E4F",
    screens: {
      ground: { bg: "#3A2A1C", fg: "#F3EBDD", accent: "#E2A77F" },
      form: { bg: "#6B4A33", fg: "#F3EBDD" },
      unlock: { bg: "#B3532F", fg: "#FFF8EE" },
      wrap: [{ bg: "#8F9A72", fg: "#1F2416" }, { bg: "#E2C896", fg: "#3A2A1C" }, { bg: "#C98E4F", fg: "#2B1D10" }],
      finale: { bg: "#F3EBDD", fg: "#3A2A1C", accent: "#B3532F" },
    },
  },
  {
    id: "japandi",
    name: "Japandi Calm",
    tagline: "Quiet and minimal: oat, ash wood, charcoal and sage. Straight lines, no fuss.",
    fonts: { heading: "cormorant", body: "inter", headingWeight: 600, tracking: 0 },
    card: { radius: 6, tilt: 0, shadow: false, outline: "#2E2D2B" },
    cards: [
      { color: "#F7F3EC", ink: "#2E2D2B" },
      { color: "#CDB79E", ink: "#2E2D2B" },
      { color: "#A3AE95", ink: "#1E241B" },
      { color: "#2E2D2B", ink: "#EDE6DA" },
      { color: "#B98B73", ink: "#1E1814" },
    ],
    rooms: ["#EDE6DA", "#E3DCCF", "#D8D2C4", "#EAE4DA"],
    moves: ["#A3AE95", "#CDB79E", "#B98B73"],
    prompt: "#E3DCCF",
    screens: {
      ground: { bg: "#2E2D2B", fg: "#EDE6DA", accent: "#CDB79E" },
      form: { bg: "#EDE6DA", fg: "#2E2D2B" },
      unlock: { bg: "#A3AE95", fg: "#1E241B" },
      wrap: [{ bg: "#E3DCCF", fg: "#2E2D2B" }, { bg: "#CDB79E", fg: "#2E2D2B" }, { bg: "#A3AE95", fg: "#1E241B" }],
      finale: { bg: "#F7F3EC", fg: "#2E2D2B", accent: "#7A6A58" },
    },
  },
  {
    id: "mid-century",
    name: "Mid-Century Modern",
    tagline: "Retro and graphic: mustard, teak, olive and teal with geometric type.",
    fonts: { heading: "josefin", body: "lato", headingWeight: 700, tracking: 0, uppercase: true },
    card: { radius: 14, tilt: 0.7, shadow: true },
    cards: [
      { color: "#E0A526", ink: "#2A1A0C" },
      { color: "#1F6F78", ink: "#FFF6E5" },
      { color: "#B4501A", ink: "#FFF6E5" },
      { color: "#616D32", ink: "#FFF6E5" },
      { color: "#9C5A2E", ink: "#FFF6E5" },
    ],
    rooms: ["#F4EAD5", "#E8D7B5", "#F1E2C3", "#E5D3AE"],
    moves: ["#1F6F78", "#616D32", "#B4501A"],
    prompt: "#E0A526",
    screens: {
      ground: { bg: "#2A1A0C", fg: "#F4EAD5", accent: "#E0A526" },
      form: { bg: "#1F6F78", fg: "#FFF6E5" },
      unlock: { bg: "#B4501A", fg: "#FFF6E5" },
      wrap: [{ bg: "#E0A526", fg: "#2A1A0C" }, { bg: "#616D32", fg: "#FFF6E5" }, { bg: "#9C5A2E", fg: "#FFF6E5" }],
      finale: { bg: "#F4EAD5", fg: "#2A1A0C", accent: "#B4501A" },
    },
  },
  {
    id: "coastal",
    name: "Coastal Chic",
    tagline: "Breezy: sea glass, sand, navy and crisp white. For beach and lake homes.",
    fonts: { heading: "dmserif", body: "dmsans", headingWeight: 400, tracking: -0.01 },
    card: { radius: 24, tilt: 0.4, shadow: true },
    cards: [
      { color: "#1E3A5F", ink: "#F6F1E7" },
      { color: "#A8D5C8", ink: "#12283F" },
      { color: "#F6F1E7", ink: "#1E3A5F" },
      { color: "#2F7C85", ink: "#FFFFFF" },
      { color: "#E8DCC4", ink: "#1E3A5F" },
    ],
    rooms: ["#DCEFEA", "#E8DCC4", "#CFE3EE", "#F6F1E7"],
    moves: ["#2F7C85", "#1E3A5F", "#A8D5C8"],
    prompt: "#A8D5C8",
    screens: {
      ground: { bg: "#1E3A5F", fg: "#F6F1E7", accent: "#A8D5C8" },
      form: { bg: "#2F7C85", fg: "#FFFFFF" },
      unlock: { bg: "#F6F1E7", fg: "#1E3A5F" },
      wrap: [{ bg: "#A8D5C8", fg: "#12283F" }, { bg: "#1E3A5F", fg: "#F6F1E7" }, { bg: "#E8DCC4", fg: "#1E3A5F" }],
      finale: { bg: "#F6F1E7", fg: "#1E3A5F", accent: "#2F7C85" },
    },
  },
  {
    id: "moody-jewel",
    name: "Moody Jewel",
    tagline: "Dark and dramatic: merlot, plum, deep teal and brass. For luxury listings.",
    fonts: { heading: "playfair", body: "lato", headingWeight: 700, headingItalic: true, tracking: -0.01 },
    card: { radius: 4, tilt: 0, shadow: true, outline: "#C9A44C" },
    cards: [
      { color: "#6E1F2B", ink: "#F3E6CF" },
      { color: "#164A50", ink: "#F3E6CF" },
      { color: "#4B2348", ink: "#F3E6CF" },
      { color: "#C9A44C", ink: "#1C1A1F" },
      { color: "#2B2A33", ink: "#F3E6CF" },
    ],
    rooms: ["#1C1A1F", "#24181D", "#14272A", "#201A26"],
    moves: ["#164A50", "#4B2348", "#6E1F2B"],
    prompt: "#24181D",
    screens: {
      ground: { bg: "#1C1A1F", fg: "#F3E6CF", accent: "#C9A44C" },
      form: { bg: "#164A50", fg: "#F3E6CF" },
      unlock: { bg: "#6E1F2B", fg: "#F3E6CF" },
      wrap: [{ bg: "#4B2348", fg: "#F3E6CF" }, { bg: "#164A50", fg: "#F3E6CF" }, { bg: "#6E1F2B", fg: "#F3E6CF" }],
      finale: { bg: "#C9A44C", fg: "#1C1A1F", accent: "#1C1A1F" },
    },
  },
  {
    id: "maximalist",
    name: "Maximalist Pop",
    tagline: "More is more: clashing brights, pillowy curves and big personality.",
    fonts: { heading: "bricolage", body: "dmsans", headingWeight: 800, tracking: -0.03 },
    card: { radius: 44, tilt: 1.4, shadow: true },
    cards: [
      { color: "#C8D62B", ink: "#14213D" },
      { color: "#F06BA8", ink: "#14213D" },
      { color: "#2D4FD6", ink: "#FFFFFF" },
      { color: "#FF8A3D", ink: "#14213D" },
      { color: "#1FB5B0", ink: "#14213D" },
    ],
    rooms: ["#1FB5B0", "#F06BA8", "#2D4FD6", "#C8D62B"],
    moves: ["#FF8A3D", "#2D4FD6", "#F06BA8"],
    prompt: "#C8D62B",
    screens: {
      ground: { bg: "#14213D", fg: "#FFF4E8", accent: "#F06BA8" },
      form: { bg: "#2D4FD6", fg: "#FFFFFF" },
      unlock: { bg: "#F06BA8", fg: "#14213D" },
      wrap: [{ bg: "#1FB5B0", fg: "#14213D" }, { bg: "#C8D62B", fg: "#14213D" }, { bg: "#FF8A3D", fg: "#14213D" }],
      finale: { bg: "#FFF4E8", fg: "#14213D", accent: "#2D4FD6" },
    },
  },
  {
    id: "soft-blush",
    name: "Soft Blush",
    tagline: "Romantic and gentle: dusty pink, lilac, butter yellow and aubergine.",
    fonts: { heading: "fraunces", body: "dmsans", headingWeight: 500, headingItalic: true, tracking: -0.01 },
    card: { radius: 32, tilt: 0.5, shadow: false },
    cards: [
      { color: "#D9A5A0", ink: "#3E1F35" },
      { color: "#C3B1D6", ink: "#3E1F35" },
      { color: "#F2DE9B", ink: "#3E1F35" },
      { color: "#8E5F6E", ink: "#FFF5F2" },
      { color: "#4A2840", ink: "#FBE9E4" },
    ],
    rooms: ["#FBE9E4", "#EFE6F5", "#FBF3DC", "#F4E1E4"],
    moves: ["#8E5F6E", "#C3B1D6", "#D9A5A0"],
    prompt: "#F2DE9B",
    screens: {
      ground: { bg: "#4A2840", fg: "#FBE9E4", accent: "#F2DE9B" },
      form: { bg: "#8E5F6E", fg: "#FFF5F2" },
      unlock: { bg: "#D9A5A0", fg: "#3E1F35" },
      wrap: [{ bg: "#C3B1D6", fg: "#3E1F35" }, { bg: "#F2DE9B", fg: "#3E1F35" }, { bg: "#D9A5A0", fg: "#3E1F35" }],
      finale: { bg: "#FBE9E4", fg: "#4A2840", accent: "#8E5F6E" },
    },
  },
];

export const DEFAULT_THEME_ID = "original";

export function getTheme(id: string | undefined | null): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

/** Picks a readable text colour (near-black or white) for a background. */
export function inkFor(bg: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(bg);
  if (!m) return "#000000";
  const v = parseInt(m[1], 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin((v >> 16) & 255) + 0.7152 * lin((v >> 8) & 255) + 0.0722 * lin(v & 255);
  return L > 0.22 ? "#000000" : "#FFFFFF";
}

/** Next card colours for a tour that already has `cardCount` cards. */
export function nextCardColors(theme: Theme, cardCount: number) {
  return theme.cards[cardCount % theme.cards.length];
}

/**
 * Recolours every step to match a theme. Card colours cycle through the theme,
 * each room gets its own background, and "go somewhere" screens cycle too.
 * Words, icons and order are left alone.
 */
export function applyTheme(steps: TourStep[], theme: Theme): TourStep[] {
  const roomIndex = new Map<string, number>();
  let card = 0;
  let move = 0;
  return steps.map((s) => {
    if (s.type === "card") {
      if (!roomIndex.has(s.point)) roomIndex.set(s.point, roomIndex.size);
      const c = theme.cards[card++ % theme.cards.length];
      return { ...s, color: c.color, ink: c.ink, bg: theme.rooms[roomIndex.get(s.point)! % theme.rooms.length] };
    }
    if (s.type === "move") return { ...s, bg: theme.moves[move++ % theme.moves.length] };
    return { ...s, bg: theme.prompt };
  });
}
