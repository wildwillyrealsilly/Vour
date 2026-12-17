// Everything the dashboard needs in one call: tours and recent visits.
import { requireAgent } from "@/lib/agentApi";
import { json } from "@/lib/http";
import { getStore } from "@/lib/store";
import { applyExpiry, describeStep } from "@/lib/visits";

export async function GET() {
  const denied = await requireAgent();
  if (denied) return denied;
  const store = getStore();
  const tours = await store.listTours();
  const raw = await store.listVisits(undefined, 100);
  const visits = await Promise.all(
    raw.map(async (v) => {
      const fresh = applyExpiry(v);
      if (fresh !== v) await store.saveVisit(fresh);
      const tour = tours.find((t) => t.id === fresh.tourId);
      // Strip secrets before sending to the dashboard.
      const { codeHash: _c, visitorToken: _t, ...safe } = fresh;
      return { ...safe, where: tour && fresh.status === "touring" ? describeStep(tour, fresh.stepIndex) : null };
    }),
  );
  return json({ tours, visits });
}
