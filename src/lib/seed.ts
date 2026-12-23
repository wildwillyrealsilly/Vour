// Demo data matching the approved prototype. Used when no database is connected,
// and as the starting tour when Supabase is first set up.

import type { CardReaction, Tour, Visit } from "./types";

export const DEMO_TOUR_ID = "grenoble";

export function demoTour(): Tour {
  return {
    id: DEMO_TOUR_ID,
    address: "12010 N Grenoble Way",
    agentName: "Liana B.",
    agentPhone: "",
    brokerage: "Presidio Real Estate",
    doorCode: "4812",
    windowMinutes: 45,
    active: true,
    themeId: "original",
    rules: {
      requirePhoneVerification: true,
      requirePhotoId: false,
      approveEachVisitor: true,
      alertOnStartAndCheckout: true,
    },
    steps: [
      { type: "card", id: "c1", point: "Entryway", title: "Chandelier", icon: "chandelier", color: "#3B10F0", ink: "#FFFFFF", bg: "#F7C748",
        body: "Look up! That light fixture was imported from Italy. Take a close look, just don't swing on it." },
      { type: "card", id: "c2", point: "Entryway", title: "Smart Home", icon: "lock", color: "#EE9A4A", ink: "#FFFFFF", bg: "#F7C748",
        body: "Did you notice the screen by the door? The whole home runs on a top-of-the-line security system." },
      { type: "card", id: "c3", point: "Living Room", title: "Natural Light", icon: "sun", color: "#F7C748", ink: "#000000", bg: "#8E1BEF",
        body: "Take a second and notice all of these big windows. Homes with lots of natural light can lift your mood." },
      { type: "card", id: "c4", point: "Living Room", title: "Hardwood Floors", icon: "floor", color: "#2EF0F0", ink: "#000000", bg: "#8E1BEF",
        body: "These premium floors were installed less than a year ago." },
      { type: "card", id: "c5", point: "Living Room", title: "Gas Fireplace", icon: "fire", color: "#F21BEA", ink: "#000000", bg: "#8E1BEF",
        body: "Chilly out? This gas fireplace turns on with the flip of a switch. No firewood needed." },
      { type: "move", id: "m1", destination: "Upstairs", title: "Head upstairs", question: "Did you make it yet?", icon: "stairs", bg: "#58C9C9" },
      { type: "prompt", id: "p1", title: "Take a moment and look at that view!", subtitle: "Could you imagine sharing this space with your loved ones?", bg: "#F7C748" },
    ],
  };
}

function ago(now: Date, hours: number): string {
  return new Date(now.getTime() - hours * 3600_000).toISOString();
}

function pastVisit(
  now: Date,
  id: string,
  name: string,
  hoursAgo: number,
  home: number,
  tour: number,
  standout: string,
  hasRealtor: boolean,
  wantsFollowUp: boolean,
  reactions: CardReaction[] = [],
): Visit {
  const start = ago(now, hoursAgo);
  const end = ago(now, hoursAgo - 0.5);
  return {
    id,
    tourId: DEMO_TOUR_ID,
    name,
    email: "",
    phone: "+18015550100",
    visitorType: "buyer",
    status: "checked_out",
    codeHash: null,
    codeAttempts: 0,
    visitorToken: "demo",
    createdAt: start,
    approvedAt: start,
    windowEndsAt: end,
    startedAt: start,
    endedAt: end,
    stepIndex: 7,
    helpRequestedAt: null,
    events: [
      { at: start, text: "Arrived and requested entry" },
      { at: start, text: "Approved, door code sent" },
      { at: end, text: "Checked out, confirmed doors and lights" },
    ],
    feedback: {
      homeRating: home,
      tourRating: tour,
      standout,
      sellerQuestions: "",
      couldBeBetter: "",
      hasRealtor,
      wantsFollowUp,
    },
    reactions,
  };
}

export function demoVisits(now = new Date()): Visit[] {
  return [
    pastVisit(now, "v_demo1", "Sam R.", 20, 5, 5, "The natural light sold me. Is the fireplace original?", false, true, [
      { cardId: "c3", point: "Living Room", title: "Natural Light", reaction: "love" },
      { cardId: "c5", point: "Living Room", title: "Gas Fireplace", reaction: "question" },
    ]),
    pastVisit(now, "v_demo2", "Priya K.", 70, 4, 5, "Loved the cards. Wish I knew the HOA fees.", true, false),
    pastVisit(now, "v_demo3", "Marcus T.", 96, 3, 4, "Smaller backyard than the photos suggested.", false, false),
  ];
}
