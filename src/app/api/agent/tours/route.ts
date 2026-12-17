// Create a new tour from the "Create tour" screen.
import { requireAgent } from "@/lib/agentApi";
import { fail, json, readJson } from "@/lib/http";
import { demoTour } from "@/lib/seed";
import { getStore } from "@/lib/store";
import { cleanTour } from "@/lib/tourInput";
import type { Tour } from "@/lib/types";
import { randomBytes } from "node:crypto";

export async function POST(req: Request) {
  const denied = await requireAgent();
  if (denied) return denied;
  const raw = await readJson<Tour>(req);
  if (!raw.address || String(raw.address).trim().length < 3) return fail("Please enter the listing address.");
  const base = demoTour();
  const blank: Tour = {
    ...base,
    id: `t_${randomBytes(5).toString("base64url")}`,
    address: "",
    doorCode: "",
    steps: [],
  };
  const tour = cleanTour(raw, blank);
  await getStore().saveTour(tour);
  return json({ tour });
}
