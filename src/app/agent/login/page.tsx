import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { DEMO_PASSCODE, isAgent, usingDemoPasscode } from "@/lib/auth";
import { isDemoMode } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAgent()) redirect("/agent");
  return <LoginForm demoHint={isDemoMode() && usingDemoPasscode() ? DEMO_PASSCODE : null} />;
}
