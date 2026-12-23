// A second sample tour for demo mode: a real new-build home, room by room.
//
// Sources, read on 22 December 2026:
// - Builder: https://www.davidweekleyhomes.com/homes-ready-soon/ut/salt-lake-city/layton/eastridge-park-60-65/53400558
//   (and the floor plan PDF linked there)
// - Listing: https://bestutahrealestate.com/utah/layton/1290-e-amaryllis-way-558-pid-10-395-0558-dav
// - 3D walkthrough: https://my.matterport.com/show/?m=CRL8QcqGs8d
//
// The walkthrough shows a furnished home with the same floor plan, not this exact one: its
// basement is finished and its owner's bath has no tub. So the cards only state what the
// builder, the listing or this home's own floor plan says. Vour isn't affiliated with the
// builder, so the tour starts paused (preview only) and has no door code.

import { applyTheme, getTheme } from "./themes";
import type { CardStep, IconName, MoveStep, PromptStep, Tour, TourStep } from "./types";

export const ONTARIO_TOUR_ID = "amaryllis";

// Colours are filled in by applyTheme below.
const BLANK = { color: "#000000", ink: "#FFFFFF", bg: "#000000" };

const card = (id: string, point: string, title: string, icon: IconName, body: string): CardStep =>
  ({ type: "card", id, point, title, icon, body, ...BLANK });
const move = (id: string, destination: string, title: string, icon: IconName, question = "Did you make it yet?"): MoveStep =>
  ({ type: "move", id, destination, title, icon, question, bg: BLANK.bg });
const prompt = (id: string, title: string, subtitle: string): PromptStep =>
  ({ type: "prompt", id, title, subtitle, bg: BLANK.bg });

const STEPS: TourStep[] = [
  // Main floor, front to back
  card("entry", "Entry", "Look Straight Ahead", "door", "Stand just inside the door. The hall draws your eye all the way to the back of the house. That's where we're headed."),
  card("study", "Study", "Room to Think", "desk", "Two front windows and a wide opening to the entry. Work from home, or make it a music room, library or den?"),
  card("powder", "Powder Room", "The Guest Bath", "bath", "A half bath just off the entry hall, so guests never have to go upstairs."),
  card("family-fire", "Family Room", "Fireplace", "fire", "The fireplace anchors the far wall. Where would your sofa go?"),
  card("family-open", "Family Room", "One Big Room", "sofa", "Family, dining and kitchen share one open space across the back of the house. Turn slowly and take it all in."),
  card("dining", "Dining Area", "Middle of It All", "dining", "The table sits between the kitchen island and the family room. How many chairs would you need?"),
  card("sunroom", "Sunroom", "The Bright Spot", "sun", "Windows on two sides and a glass slider on the third. Find the spot where you'd drink your morning coffee."),
  move("to-deck", "Covered Deck", "Step out onto the deck", "door", "Are you outside?"),
  card("deck", "Covered Deck", "Shade Included", "grill", "It's covered, so the grill can stay out all year. Please slide the door closed behind you when you head in."),
  prompt("view", "Stand still for ten seconds.", "What do you see? What do you hear?"),
  move("to-kitchen", "Kitchen", "Head back in to the kitchen", "kitchen", "Is the slider closed?"),
  card("kitchen-island", "Kitchen", "Nearly 8-Foot Island", "counter", "Sink and dishwasher on one side, room to gather on the other. Go ahead, lean on it."),
  card("kitchen-finishes", "Kitchen", "Quartz + Two Tones", "cabinet", "Quartz countertops with two-tone cabinets. Open a drawer or two and see how they feel."),
  card("kitchen-range", "Kitchen", "Gas Range", "oven", "Stand where the cook stands. You can see the island, the table and the fireplace from here."),
  card("pantry", "Pantry", "Walk Right In", "door", "A true walk-in pantry, right off the kitchen. Picture it after a big grocery run."),
  card("mudroom", "Mudroom", "The Drop Zone", "pin", "The floor plan calls this the backpack rack. Coats, bags and shoes land here, between the garage and the kitchen."),
  move("to-garage", "Garage", "Peek into the garage", "car", "Watch your step. Are you in?"),
  card("garage", "Garage", "Room for Three", "car", "Listed as a three-car garage with extra height. Bikes, skis, a workbench: what goes where?"),
  // Basement before upstairs, so the tour ends on the owner's suite
  move("to-basement", "Basement", "Head down to the basement", "stairs-down"),
  card("basement", "Basement", "A Blank Page", "brush", "About 1,300 unfinished square feet with 9-foot ceilings. Movie room, gym, guest suite? Pace it out."),
  card("storage", "Basement", "Storage + Systems", "key", "Look for the storage room, the nook under the stairs and the mechanical room. Ask if bathroom plumbing is roughed in."),
  // Upstairs
  move("to-upstairs", "Upstairs", "Head all the way upstairs", "stairs"),
  card("retreat", "Upstairs Retreat", "A Second Living Room", "game", "An open retreat with 9-foot ceilings at the top of the stairs. Game night, homework or quiet reading?"),
  card("bed2", "Bedroom 2", "Back Bedroom", "bed", "A back-facing window and its own closet. Whose room would this be?"),
  card("bed3", "Bedroom 3", "Next Door", "bed", "Another back-facing bedroom, with a long wall closet. Compare it with the last one. Which do you like better?"),
  card("bath2", "Hall Bath", "Two Sinks", "bath", "Two sinks for busy mornings, plus a tub, right between the bedrooms and the hall."),
  card("laundry", "Laundry Room", "No Stairs Needed", "washer", "Laundry is up here, on the same floor as every bedroom. The plan adds a countertop for folding."),
  card("owner-bed", "Owner's Retreat", "Your Room", "bed", "Three windows across the back wall, and more on the side. Which wall gets the bed?"),
  card("owner-bath", "Owner's Bath", "Soak or Shower", "drop", "A soaking tub and a separate shower, two sinks, and a private toilet room."),
  card("owner-closet", "Walk-In Closet", "Keep Going", "star", "The closet is through the bath. Step in and turn around. Is there room for two?"),
  prompt("finish", "Before you head down, pick your favorite room.", "Could you see yourself living here?"),
  card("facts", "Good to Know", "Worth Asking About", "book", "New construction, with an HOA listed at $15 a month. Ask what the HOA covers and which finishes are included."),
];

export function ontarioTour(): Tour {
  const themeId = "warm-earth";
  return {
    id: ONTARIO_TOUR_ID,
    address: "1290 E Amaryllis Way",
    agentName: "Liana B.",
    agentPhone: "",
    brokerage: "sample tour only, not affiliated with the builder or listing agent",
    doorCode: "",
    windowMinutes: 60,
    active: false,
    themeId,
    rules: { requirePhoneVerification: true, requirePhotoId: false, approveEachVisitor: true, alertOnStartAndCheckout: true },
    steps: applyTheme(STEPS, getTheme(themeId)),
  };
}
