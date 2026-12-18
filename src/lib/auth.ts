// Very small login for the agent dashboard: one passcode, kept in an env var.
// Good enough for a one-agent pilot; swap for Supabase Auth when more agents join.

import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "vour_agent";
export const DEMO_PASSCODE = "vour-demo";

export function agentPasscode(): string {
  return process.env.AGENT_PASSCODE || DEMO_PASSCODE;
}

export function usingDemoPasscode(): boolean {
  return !process.env.AGENT_PASSCODE;
}

function secret(): string {
  return process.env.SESSION_SECRET || "vour-demo-secret-change-me";
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function sessionValue(): string {
  // Changing the passcode logs everyone out.
  return sign(`agent:${agentPasscode()}`);
}

export function passcodeMatches(attempt: string): boolean {
  const a = Buffer.from(sign(attempt.trim()));
  const b = Buffer.from(sign(agentPasscode()));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function setAgentSession() {
  const jar = await cookies();
  jar.set(COOKIE, sessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearAgentSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function isAgent(): Promise<boolean> {
  const jar = await cookies();
  const v = jar.get(COOKIE)?.value;
  if (!v) return false;
  const a = Buffer.from(v);
  const b = Buffer.from(sessionValue());
  return a.length === b.length && timingSafeEqual(a, b);
}
