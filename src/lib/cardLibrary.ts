// Highlight cards an agent can drop into a tour. None of them belong to a particular
// room: the agent picks the room separately (see ROOMS in destinations.ts).
//
// The selection comes from Zillow's published research on what listings mention, what
// buyers search for, and what homes with a feature sell for. See docs/CARDS.md.
import type { IconName } from "./types";

export const SOURCES = {
  premium2026: { label: "Zillow, Mar 2026", url: "https://zillow.mediaroom.com/2026-03-24-Cottagecore,-customization-quartzite-Zillows-2026-home-features-that-sell-for-more" },
  premium2025: { label: "Zillow, Mar 2025", url: "https://zillow.mediaroom.com/2025-03-25-Organic-modernism-goes-mainstream-Nature-inspired-design-helps-homes-sell-for-12,500-more" },
  premium2023: { label: "Zillow, Apr 2023", url: "https://zillow.mediaroom.com/2023-04-04-She-sheds,-steam-ovens-can-help-sell-homes-for-up-to-17,400-more" },
  trends: { label: "Zillow, Oct 2025", url: "https://zillow.mediaroom.com/2025-10-15-Zillows-2026-home-trends-Color-drenched,-whimsical-and-resilient" },
  buzz: { label: "Zillow, Apr 2026", url: "https://zillow.mediaroom.com/2026-04-16-The-Zillow-Buzz-Index-reveals-the-home-features-buyers-cant-resist-right-now" },
  searches: { label: "Zillow, Dec 2026", url: "https://www.zillow.com/learn/zeitgeist-2026/" },
  survey: { label: "Zillow survey, 2026", url: "https://www.zillow.com/research/buyers-housing-trends-report-2026/" },
} as const;

export const CATEGORIES = ["Finishes", "Character", "Fixtures", "Outdoors", "Smart & green", "Safety", "Lifestyle", "Home & setting"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface LibraryCard {
  /** Card title the visitor sees. */
  label: string;
  category: Category;
  icon: IconName;
  /** Starter text the visitor sees unless the agent rewrites it, so it must read well and claim nothing specific. */
  body: string;
  /** Extra words the search bar should match. */
  keywords: string;
  /** Why it is worth a card. Shown to the agent only. */
  stat?: { text: string; source: keyof typeof SOURCES };
}

type Row = [label: string, icon: IconName, body: string, keywords: string, stat?: [text: string, source: keyof typeof SOURCES]];

const sold = (pct: number) => `Sold for ${pct}% more`;
const mentions = (pct: number) => `Listing mentions up ${pct}%`;
const interest = (pct: number) => `${pct}% more buyer interest`;

const ROWS: Record<Category, Row[]> = {
  Finishes: [
    ["Quartzite Countertops", "counter", "Run your hand along this. Quartzite is a natural stone, so no two slabs look the same.", "counter stone slab island", [sold(5.3), "premium2026"]],
    ["Quartz Countertops", "counter", "Smooth, tough and easy to wipe clean. Quartz never needs sealing.", "counter stone island", [sold(3), "premium2026"]],
    ["Soapstone Surfaces", "counter", "Feel how soft this stone is. Soapstone gets richer looking as it ages.", "counter countertops stone", [sold(2.7), "premium2026"]],
    ["Marble Details", "counter", "Take a close look at the veining. Every piece of marble has its own pattern.", "counter countertops stone", [sold(1.9), "premium2026"]],
    ["Hardwood Floors", "floor", "Look down! Real wood floors bring warmth to a space.", "flooring wood oak planks", ["Sold 2.4 days faster", "premium2023"]],
    ["White Oak Floors", "floor", "Notice the light, natural grain of the white oak under your feet.", "flooring hardwood wood", [sold(3.2), "premium2025"]],
    ["Herringbone Floors", "floor", "Look down! These boards are laid in a classic herringbone zigzag.", "flooring hardwood wood pattern chevron", [sold(2.6), "premium2025"]],
    ["Terrazzo", "floor", "See the flecks of stone? Terrazzo is made by setting chips into a polished surface.", "flooring tile", [sold(2.6), "premium2023"]],
    ["Venetian Plaster", "brush", "Step closer to this wall. Venetian plaster is layered by hand to give it depth.", "wall walls paint texture limewash", [sold(3), "premium2025"]],
    ["Color Drenching", "brush", "One color, everywhere you look. Walls, trim and ceiling all match on purpose.", "colour paint walls bold", [mentions(149), "trends"]],
    ["Walnut Cabinets", "cabinet", "Open a door and feel the weight. These cabinets are walnut.", "cabinetry wood storage", [sold(2.2), "premium2025"]],
    ["Custom Finishes", "star", "Look closely at the details here. This was chosen for this home, not picked off a shelf.", "bespoke customized built-in millwork craftsmanship", [sold(3), "premium2026"]],
  ],
  Character: [
    ["Natural Light", "sun", "Take a second and notice the light in here.", "windows bright sunny skylight"],
    ["Light Fixture", "chandelier", "Look up! This light fixture sets the mood for the whole space.", "chandelier lighting lamp pendant"],
    ["Fireplace", "fire", "Picture a chilly evening right here by the fire.", "gas wood hearth mantel"],
    ["Exposed Beams", "beams", "Look up! These beams give the ceiling its character.", "ceiling wood rustic vaulted", [interest(19.7), "buzz"]],
    ["Exposed Brick", "brick", "Go ahead, touch the wall. Exposed brick adds texture you can't fake.", "wall loft industrial", [interest(14.9), "buzz"]],
    ["Arched Doorways", "arch", "Notice the curve as you walk through. Arches soften the whole space.", "arch archway entry", [interest(14.4), "buzz"]],
    ["Open Shelving", "cabinet", "Everything within reach. What would you put on display here?", "shelves storage", [interest(14.7), "buzz"]],
    ["Vintage Details", "star", "Look for the details that give this home its history.", "antique historic original retro victorian", [interest(14.3), "buzz"]],
    ["Midcentury Style", "sofa", "Clean lines and warm wood. This is midcentury style at its best.", "mid-century modern retro", [interest(12.8), "buzz"]],
    ["Shiplap", "brush", "Those wooden boards on the wall are shiplap, a farmhouse favorite.", "wall wood farmhouse paneling", ["Sold 2.3 days faster", "premium2023"]],
    ["Reading Nook", "book", "Grab a seat. This is the spot for a good book and a quiet hour.", "books library window seat cozy", [mentions(48), "trends"]],
  ],
  Fixtures: [
    ["New Appliances", "oven", "Take a look at the appliances. Go ahead and open one up.", "stainless fridge refrigerator dishwasher range washer dryer", [sold(2.7), "premium2025"]],
    ["Pro-Grade Appliances", "oven", "Love to cook? These appliances are built for it.", "professional chef gourmet range stove", [sold(3.6), "premium2023"]],
    ["Steam Oven", "oven", "This oven cooks with steam, which helps keep food from drying out.", "appliance chef cooking", [sold(5.3), "premium2023"]],
    ["Pot Filler", "drop", "See the tap over the stove? It fills big pots right where you cook.", "faucet water stove cooking", [sold(2.2), "premium2025"]],
    ["Ice Machine", "drop", "Fresh ice whenever you want it. Your next get-together is covered.", "maker bar appliance", [sold(2), "premium2025"]],
    ["Spa-Style Shower", "drop", "Imagine starting every morning here.", "bath wet room rainfall steam wellness", [mentions(22), "trends"]],
    ["Storage Space", "cabinet", "Open it up and take a look. There's a place for everything.", "closet pantry shelves cabinets walk-in", ["Important to about 66% of buyers", "survey"]],
  ],
  Outdoors: [
    ["Swimming Pool", "waves", "Picture the first warm day of the year, right here.", "swim hot tub spa saltwater", ["No. 1 feature search", "searches"]],
    ["Saltwater Pool", "waves", "This pool uses salt to keep the water clean, which many swimmers find gentler.", "swim swimming", [interest(11.4), "buzz"]],
    ["Outdoor Kitchen", "grill", "Dinner outside, without running back in for anything.", "grill bbq barbecue patio", [sold(4.4), "premium2026"]],
    ["Pizza Oven", "grill", "Pizza night, upgraded. What's your go-to topping?", "outdoor cooking wood fired", [sold(3.7), "premium2023"]],
    ["Outdoor Shower", "drop", "Rinse off under the open sky.", "pool beach", [sold(4.3), "premium2026"]],
    ["Outdoor Fireplace", "fire", "Stay outside long after the sun goes down.", "fire pit firepit patio", [sold(2.8), "premium2026"]],
    ["Private Outdoor Space", "tree", "Step out and take a breath. This space is all yours.", "yard patio deck garden balcony lawn landscaping", ["Important to about 70% of buyers", "survey"]],
    ["Fenced Yard", "fence", "Fenced in and ready to enjoy.", "backyard fence dog pet privacy", ["Sold 2.9 days faster", "premium2023"]],
    ["Bluestone Patio", "floor", "Those cool blue-gray pavers underfoot are bluestone.", "stone pavers deck", [sold(2.2), "premium2025"]],
    ["Backyard Studio", "door", "A little getaway just steps from the house. How would you use it?", "she shed studio workshop hobby", [sold(2.5), "premium2023"]],
    ["Tree House", "tree", "Look up! Not every home comes with one of these.", "play treehouse", [interest(14.6), "buzz"]],
    ["Private Dock", "waves", "Walk out to the end and take in the water.", "boat lake waterfront river", [sold(5.4), "premium2026"]],
  ],
  "Smart & green": [
    ["Smart Home", "phone", "Lights, locks or temperature: parts of this home can be run from a phone.", "thermostat automation speaker technology wifi security"],
    ["Doorbell Camera", "lock", "Did you spot the camera at the door? See who's there from anywhere.", "security ring video", ["Sold 5.1 days faster", "premium2023"]],
    ["EV Charging", "bolt", "Plug in at night and wake up to a full charge.", "electric vehicle car charger tesla garage", [mentions(25), "trends"]],
    ["Whole-Home Battery", "bolt", "This battery stores power for when it's needed.", "backup power solar generator energy", [mentions(40), "trends"]],
    ["Energy Efficient", "leaf", "This home was set up with lower energy use in mind.", "zero energy ready solar panels insulation green sustainable eco", [mentions(70) + " (zero-energy-ready)", "trends"]],
    ["Heat Pump", "leaf", "One system that both heats and cools the home.", "hvac heating cooling furnace", ["Sold 3 days faster", "premium2023"]],
    ["Air Conditioning", "leaf", "Hot out? You'll be glad this home has air conditioning.", "ac a/c hvac cooling central", ["Important to 81% of buyers", "survey"]],
  ],
  Safety: [
    ["Storm Shutters", "lock", "These shutters are here to help protect the windows in a storm.", "hurricane weather wind", [sold(2.3), "premium2023"]],
    ["Flood Protection", "drop", "Ask the agent about the flood protection built into this property.", "elevated water barrier sump", [mentions(64), "trends"]],
    ["Fire Protection", "lock", "Ask the agent about the fire protection features here.", "sprinkler wildfire defensible space alarm", [mentions(28), "trends"]],
  ],
  Lifestyle: [
    ["Golf Simulator", "game", "Tee time, rain or shine.", "sports putting green recreation", [sold(2.7), "premium2026"]],
    ["Pickleball Court", "game", "Grab a paddle. Who's up for a match?", "sports tennis recreation", [mentions(25), "trends"]],
    ["Wellness Space", "leaf", "Slow down for a second. This space is made for unwinding.", "sauna gym yoga spa cold plunge meditation", [mentions(33), "trends"]],
    ["Wine Storage", "wine", "A proper place for the good bottles.", "cellar bar fridge", [sold(1.2), "premium2023"]],
  ],
  "Home & setting": [
    ["Recently Remodeled", "brush", "Look around. This has been recently remodeled.", "renovated updated upgrade new", [sold(2.2), "premium2026"]],
    ["Move-In Ready", "key", "Unpack and relax. What would you do with your first free weekend here?", "turnkey turn-key updated", [sold(2.9), "premium2026"]],
    ["Guest House", "door", "A separate living space on the same property. How would you use it?", "adu accessory dwelling casita in-law suite rental", [sold(2.2), "premium2025"]],
    ["Waterfront", "waves", "Stop and listen. The water is right there.", "lake river ocean beach", [sold(3), "premium2026"]],
    ["The View", "sun", "Pause here for a moment and take in the view.", "mountain city skyline ocean window scenery"],
    ["Walkable Location", "pin", "Step outside and explore. There's plenty to reach on foot.", "walkability neighborhood shops restaurants", ["Sold 2.4 days faster", "premium2023"]],
  ],
};

export const CARD_LIBRARY: LibraryCard[] = CATEGORIES.flatMap((category) =>
  ROWS[category].map(([label, icon, body, keywords, stat]) => ({
    label, category, icon, body, keywords, ...(stat ? { stat: { text: stat[0], source: stat[1] } } : {}),
  })),
);

/** Shown before the agent searches or picks a category: a mix of the basics and strong sellers. */
export const POPULAR = [
  "Natural Light", "Hardwood Floors", "Fireplace", "Quartz Countertops", "Private Outdoor Space", "Storage Space",
  "New Appliances", "Smart Home", "Recently Remodeled", "Swimming Pool", "The View", "Light Fixture",
];

const words = (s: string) => s.toLowerCase().replace(/colour/g, "color").split(/[^a-z0-9]+/).filter(Boolean);
/** "floors" and "floor" should find the same things. */
const stem = (w: string) => (w.length > 3 ? w.replace(/s$/, "") : w);

/** 0 = no match. Every word typed must start some word on the card; whole-word and title matches score higher. */
function score(query: string[], title: string, extra: string): number {
  const inTitle = words(title);
  const inExtra = words(extra);
  let total = 0;
  for (const q of query) {
    if (inTitle.some((w) => stem(w) === q)) total += 4;
    else if (inTitle.some((w) => w.startsWith(q))) total += 3;
    else if (inExtra.some((w) => w.startsWith(q))) total += 1;
    else return 0;
  }
  return total;
}

function rank<T>(items: T[], query: string, title: (t: T) => string, extra: (t: T) => string): T[] {
  const q = words(query).map(stem);
  if (!q.length) return [];
  return items
    .map((item) => ({ item, s: score(q, title(item), extra(item)) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((r) => r.item);
}

/** Highlight cards matching what the agent typed, best matches first. */
export function searchCards(query: string): LibraryCard[] {
  return rank(CARD_LIBRARY, query, (c) => c.label, (c) => `${c.keywords} ${c.category}`);
}

/** Rooms matching what the agent typed, so searching "kitchen" offers the room card. */
export function searchRooms<T extends { name: string }>(query: string, rooms: T[]): T[] {
  return rank(rooms, query, (r) => r.name, () => "");
}
