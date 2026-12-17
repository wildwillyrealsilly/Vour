// The visitor's phone checks on its own visit (e.g. waiting for approval).
import { fail, json, tokenMatches } from "@/lib/http";
import { getStore, loadVisit } from "@/lib/store";
import { publicVisit } from "@/lib/visits";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const visit = await loadVisit(id);
  if (!visit || !tokenMatches(req, visit)) return fail("Visit not found.", 404);
  const tour = await getStore().getTour(visit.tourId);
  if (!tour) return fail("Tour not found.", 404);
  return json({ visit: publicVisit(tour, visit) });
}
