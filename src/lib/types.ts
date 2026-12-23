// Core data shapes shared by the visitor app, the agent dashboard and the API.

export const ICONS = [
  "chandelier", "lock", "sun", "floor", "fire", "stairs", "stairs-down", "door", "sofa", "dining", "kitchen", "bed", "bath", "tree", "star",
  "counter", "cabinet", "oven", "drop", "brush", "beams", "brick", "arch", "book", "waves", "grill", "fence", "phone", "bolt", "leaf",
  "game", "wine", "key", "pin", "desk", "washer", "car",
] as const;
export type IconName = (typeof ICONS)[number];

/** A "Wrapped"-style fact card about one feature of a point (room) in the home. */
export interface CardStep {
  type: "card";
  id: string;
  /** The point (room) this card belongs to, e.g. "Living Room". */
  point: string;
  title: string;
  body: string;
  icon: IconName;
  /** Card face colour and its text colour. */
  color: string;
  ink: string;
  /** Screen background behind the card stack. */
  bg: string;
}

/** A "go somewhere" screen, e.g. "Head upstairs / Did you make it yet?" */
export interface MoveStep {
  type: "move";
  id: string;
  /** Where the visitor is heading, e.g. "Upstairs" or "Kitchen". Used in "Next up: ..." labels. */
  destination?: string;
  title: string;
  question: string;
  icon: IconName;
  bg: string;
}

/** A big-type prompt that helps the visitor imagine living there. */
export interface PromptStep {
  type: "prompt";
  id: string;
  title: string;
  subtitle: string;
  bg: string;
}

export type TourStep = CardStep | MoveStep | PromptStep;

export interface SafetyRules {
  requirePhoneVerification: boolean;
  requirePhotoId: boolean; // shown in the UI, enforced in a later version
  approveEachVisitor: boolean;
  alertOnStartAndCheckout: boolean;
}

export interface Tour {
  id: string;
  address: string;
  agentName: string;
  agentPhone: string;
  brokerage: string;
  /** Keypad / lockbox code the agent sets. Only shown to approved visitors. */
  doorCode: string;
  /** How long a visitor may stay after approval. */
  windowMinutes: number;
  active: boolean;
  /** Which tour style (colours, fonts, card shape) visitors see. See themes.ts. */
  themeId?: string;
  rules: SafetyRules;
  steps: TourStep[];
}

export type VisitorType = "buyer" | "realtor";

export type VisitStatus =
  | "verifying" // waiting for the text code
  | "pending" // verified, waiting for agent approval
  | "approved" // door code released
  | "touring" // inside, going through cards
  | "checked_out" // visitor finished and confirmed lock-up
  | "declined" // agent said no
  | "ended" // agent ended the tour or window expired
  | "expired";

export interface VisitEvent {
  at: string; // ISO time
  text: string;
}

export interface Feedback {
  homeRating: number; // 0-5
  tourRating: number; // 0-5
  /** The visitor's one comment box: questions or comments for the agent. */
  sellerQuestions: string;
  /** No longer asked. Kept so older visits still show their answers. */
  standout: string;
  couldBeBetter: string;
  hasRealtor: boolean | null;
  wantsFollowUp: boolean | null;
}

export const REACTIONS = ["love", "pass", "question"] as const;
export type Reaction = (typeof REACTIONS)[number];

/** A one-tap reaction. Keeps the card's title and room so it still reads well if the tour is edited later. */
export interface CardReaction {
  cardId: string;
  point: string;
  title: string;
  reaction: Reaction;
}

export interface Visit {
  id: string;
  tourId: string;
  name: string;
  email: string;
  phone: string;
  visitorType: VisitorType;
  status: VisitStatus;
  /** sha256 of the text code; never sent to the browser. */
  codeHash: string | null;
  codeAttempts: number;
  /** Secret the visitor's browser holds to act on this visit. */
  visitorToken: string;
  createdAt: string;
  approvedAt: string | null;
  windowEndsAt: string | null;
  startedAt: string | null;
  endedAt: string | null;
  stepIndex: number;
  helpRequestedAt: string | null;
  events: VisitEvent[];
  feedback: Feedback | null;
  /** Missing on visits from before reactions existed. */
  reactions?: CardReaction[];
}
