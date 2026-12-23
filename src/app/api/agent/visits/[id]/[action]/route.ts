// The agent approves, declines or ends a visit.
import { requireAgent } from "@/lib/agentApi";
import { fail, json } from "@/lib/http";
import { sendSms } from "@/lib/sms";
import { getStore, loadVisit } from "@/lib/store";
import { approve, decline, endByAgent, usesDoorCode } from "@/lib/visits";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string; action: string }> }) {
  const denied = await requireAgent();
  if (denied) return denied;
  const { id, action } = await ctx.params;
  const store = getStore();
  const visit = await loadVisit(id);
  if (!visit) return fail("Visit not found.", 404);
  const tour = await store.getTour(visit.tourId);
  if (!tour) return fail("Tour not found.", 404);

  let next = visit;
  if (action === "approve") {
    next = approve(tour, visit);
    if (next !== visit) {
      await sendSms(visit.phone, `Vour: ${tour.agentName} approved your visit to ${tour.address}. Open the tour page to ${usesDoorCode(tour) ? "get your door code" : "start"}.`);
    }
  } else if (action === "decline") {
    next = decline(visit);
    if (next !== visit) {
      await sendSms(visit.phone, `Vour: ${tour.agentName} can't approve a tour of ${tour.address} right now.`);
    }
  } else if (action === "end") {
    next = endByAgent(visit);
    if (next !== visit) {
      await sendSms(visit.phone, `Vour: ${tour.agentName} has ended your tour of ${tour.address}. Please head out${usesDoorCode(tour) ? " and lock the door behind you" : ""}.`);
    }
  } else {
    return fail("Unknown action.", 404);
  }
  if (next === visit) return fail("That visit can't be changed now.", 409);
  await store.saveVisit(next);
  return json({ ok: true });
}
