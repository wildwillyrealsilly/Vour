// Everything the visitor does during a tour: verify, start, move, react, ask for help, check out.
import { fail, json, readJson, tokenMatches } from "@/lib/http";
import { appUrl, sendSms, smsConfigured } from "@/lib/sms";
import { getStore, loadVisit } from "@/lib/store";
import type { Feedback } from "@/lib/types";
import {
  checkOut,
  makeSmsCode,
  publicVisit,
  requestHelp,
  resendCode,
  sanitizeFeedback,
  setReactions,
  setStep,
  startTour,
  usesDoorCode,
  verifyCode,
} from "@/lib/visits";

type Body = { code: string; index: number; feedback: Partial<Feedback>; reactions: Record<string, unknown> };

export async function POST(req: Request, ctx: { params: Promise<{ id: string; action: string }> }) {
  const { id, action } = await ctx.params;
  const store = getStore();
  const visit = await loadVisit(id);
  if (!visit || !tokenMatches(req, visit)) return fail("Visit not found.", 404);
  const tour = await store.getTour(visit.tourId);
  if (!tour) return fail("Tour not found.", 404);
  const body = await readJson<Body>(req);

  switch (action) {
    case "verify": {
      const result = verifyCode(tour, visit, String(body.code ?? ""));
      await store.saveVisit(result.visit);
      if (!result.ok) {
        const msg =
          result.reason === "too_many_attempts"
            ? "Too many tries. Please ask for a new code."
            : result.reason === "wrong_code"
              ? "That code doesn't match. Check your texts and try again."
              : "This request is no longer waiting for a code.";
        return json({ error: msg, visit: publicVisit(tour, result.visit) }, 400);
      }
      if (result.visit.status === "pending") {
        await sendSms(
          tour.agentPhone,
          `Vour: ${visit.name} (phone verified) wants to tour ${tour.address} now. Review: ${appUrl("/agent")}`,
        );
      }
      return json({ visit: publicVisit(tour, result.visit) });
    }
    case "resend": {
      const code = makeSmsCode();
      const next = resendCode(visit, code);
      if (!next) return fail("No more codes can be sent for this request. Please start again.");
      await store.saveVisit(next);
      await sendSms(visit.phone, `Your Vour code for ${tour.address} is ${code}.`);
      return json({ visit: publicVisit(tour, next), demoCode: smsConfigured() ? undefined : code });
    }
    case "start": {
      const next = startTour(tour, visit);
      await store.saveVisit(next);
      if (next !== visit && tour.rules.alertOnStartAndCheckout) {
        await sendSms(tour.agentPhone, `Vour: ${visit.name} started touring ${tour.address}.`);
      }
      return json({ visit: publicVisit(tour, next) });
    }
    case "step": {
      const next = setStep(tour, visit, Number(body.index ?? 0));
      if (next !== visit) await store.saveVisit(next);
      return json({ visit: publicVisit(tour, next) });
    }
    case "react": {
      const next = setReactions(tour, visit, body.reactions);
      if (next !== visit) await store.saveVisit(next);
      return json({ visit: publicVisit(tour, next) });
    }
    case "help": {
      const next = requestHelp(visit);
      await store.saveVisit(next);
      const { sent } = await sendSms(
        tour.agentPhone,
        `Vour: ${visit.name} tapped "Need help" at ${tour.address}. Their number: ${visit.phone}`,
      );
      // Tell the visitor the truth: only say "texted" if it was.
      return json({ visit: publicVisit(tour, next), texted: sent });
    }
    case "checkout": {
      const ready = setReactions(tour, visit, body.reactions);
      const next = checkOut(tour, ready, sanitizeFeedback(body.feedback));
      if (next === ready) return fail("This tour has already ended.");
      await store.saveVisit(next);
      if (tour.rules.alertOnStartAndCheckout) {
        await sendSms(tour.agentPhone, `Vour: ${visit.name} checked out of ${tour.address}${usesDoorCode(tour) ? " and confirmed lock-up" : ""}.`);
      }
      return json({ visit: publicVisit(tour, next) });
    }
    default:
      return fail("Unknown action.", 404);
  }
}
