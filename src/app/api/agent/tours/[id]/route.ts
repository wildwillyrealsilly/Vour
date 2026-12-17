// Save changes from the tour editor.
import { requireAgent } from "@/lib/agentApi";
import { fail, json, readJson } from "@/lib/http";
import { getStore } from "@/lib/store";
import { cleanTour } from "@/lib/tourInput";
import type { Tour } from "@/lib/types";

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const denied = await requireAgent();
  if (denied) return denied;
  const { id } = await ctx.params;
  const store = getStore();
  const existing = await store.getTour(id);
  if (!existing) return fail("Tour not found.", 404);
  const tour = cleanTour(await readJson<Tour>(req), existing);
  await store.saveTour(tour);
  return json({ tour });
}
