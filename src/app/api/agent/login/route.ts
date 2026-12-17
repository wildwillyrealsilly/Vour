import { passcodeMatches, setAgentSession, usingDemoPasscode } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/http";
import { isDemoMode } from "@/lib/store";

export async function POST(req: Request) {
  if (!isDemoMode() && usingDemoPasscode()) {
    return fail("The agent passcode hasn't been set up yet (AGENT_PASSCODE).", 503);
  }
  const body = await readJson<{ passcode: string }>(req);
  // Small delay makes guessing slower.
  await new Promise((r) => setTimeout(r, 400));
  if (!passcodeMatches(String(body.passcode ?? ""))) return fail("That passcode isn't right.", 401);
  await setAgentSession();
  return json({ ok: true });
}
