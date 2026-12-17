import "server-only";
import { NextResponse } from "next/server";
import type { Visit } from "./types";
import { timingSafeEqual } from "node:crypto";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function fail(message: string, status = 400) {
  return json({ error: message }, status);
}

export async function readJson<T>(req: Request): Promise<Partial<T>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? body : {};
  } catch {
    return {};
  }
}

/** The visitor's browser proves it owns a visit by sending the token it was given. */
export function tokenMatches(req: Request, visit: Visit): boolean {
  const sent = req.headers.get("x-visit-token") ?? "";
  const a = Buffer.from(sent);
  const b = Buffer.from(visit.visitorToken);
  return a.length === b.length && timingSafeEqual(a, b);
}
