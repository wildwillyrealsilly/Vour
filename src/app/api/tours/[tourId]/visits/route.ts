// A visitor at the door asks to tour: saves their details and texts a code.
import { fail, json, readJson } from "@/lib/http";
import { appUrl, sendSms, smsConfigured } from "@/lib/sms";
import { getStore } from "@/lib/store";
import type { VisitorType } from "@/lib/types";
import { createVisit, isEmail, makeSmsCode, normalizePhone, publicVisit } from "@/lib/visits";

type Body = { name: string; email: string; phone: string; visitorType: VisitorType };

export async function POST(req: Request, ctx: { params: Promise<{ tourId: string }> }) {
  const { tourId } = await ctx.params;
  const store = getStore();
  const tour = await store.getTour(tourId);
  if (!tour || !tour.active) return fail("This tour isn't open right now.", 404);

  const body = await readJson<Body>(req);
  const name = String(body.name ?? "").trim().slice(0, 100);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const phone = normalizePhone(String(body.phone ?? ""));
  const visitorType: VisitorType = body.visitorType === "realtor" ? "realtor" : "buyer";
  if (name.length < 2) return fail("Please enter your full name.");
  if (!isEmail(email)) return fail("Please enter a valid email address.");
  if (!phone) return fail("Please enter a valid mobile number.");

  const code = makeSmsCode();
  const visit = createVisit(tour, { name, email, phone, visitorType }, code);
  await store.saveVisit(visit);

  if (visit.status === "verifying") {
    await sendSms(phone, `Your Vour code for ${tour.address} is ${code}. It's for this tour only.`);
  }
  if (visit.status === "pending" && tour.rules.approveEachVisitor) {
    await sendSms(tour.agentPhone, `Vour: ${name} wants to tour ${tour.address}. Review: ${appUrl("/agent")}`);
  }

  return json({
    visitId: visit.id,
    token: visit.visitorToken,
    visit: publicVisit(tour, visit),
    // Demo mode only: there is no texting service, so show the code on screen.
    demoCode: !smsConfigured() && visit.status === "verifying" ? code : undefined,
  });
}
