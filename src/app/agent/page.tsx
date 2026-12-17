import { redirect } from "next/navigation";
import { AgentApp } from "@/components/AgentApp";
import { isAgent } from "@/lib/auth";
import { appUrl } from "@/lib/sms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tour manager | Vour" };

export default async function AgentPage() {
  if (!(await isAgent())) redirect("/agent/login");
  return <AgentApp baseUrl={appUrl()} />;
}
