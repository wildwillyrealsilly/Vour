import { clearAgentSession } from "@/lib/auth";
import { json } from "@/lib/http";

export async function POST() {
  await clearAgentSession();
  return json({ ok: true });
}
