// Where tours and visits are saved.
// With SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY set, data lives in Supabase.
// Without them, the app runs in demo mode with data kept in memory (it resets
// whenever the server restarts, which is fine for trying things out).

import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ontarioTour } from "./ontarioTour";
import { demoTour, demoVisits } from "./seed";
import type { Tour, Visit } from "./types";
import { applyExpiry } from "./visits";

export interface Store {
  getTour(id: string): Promise<Tour | null>;
  listTours(): Promise<Tour[]>;
  saveTour(tour: Tour): Promise<void>;
  getVisit(id: string): Promise<Visit | null>;
  listVisits(tourId?: string, limit?: number): Promise<Visit[]>;
  saveVisit(visit: Visit): Promise<void>;
}

class MemoryStore implements Store {
  tours = new Map<string, Tour>();
  visits = new Map<string, Visit>();

  constructor() {
    for (const t of [demoTour(), ontarioTour()]) this.tours.set(t.id, t);
    for (const v of demoVisits()) this.visits.set(v.id, v);
  }
  async getTour(id: string) {
    return structuredClone(this.tours.get(id) ?? null);
  }
  async listTours() {
    return structuredClone([...this.tours.values()]);
  }
  async saveTour(tour: Tour) {
    this.tours.set(tour.id, structuredClone(tour));
  }
  async getVisit(id: string) {
    return structuredClone(this.visits.get(id) ?? null);
  }
  async listVisits(tourId?: string, limit = 50) {
    return structuredClone(
      [...this.visits.values()]
        .filter((v) => !tourId || v.tourId === tourId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit),
    );
  }
  async saveVisit(visit: Visit) {
    this.visits.set(visit.id, structuredClone(visit));
  }
}

// Tables are created by supabase/schema.sql. Each row keeps the whole object
// in a `data` column, which keeps the pilot simple to change.
class SupabaseStore implements Store {
  constructor(private db: SupabaseClient) {}

  async getTour(id: string) {
    const { data, error } = await this.db.from("tours").select("data").eq("id", id).maybeSingle();
    if (error) throw error;
    return (data?.data as Tour) ?? null;
  }
  async listTours() {
    const { data, error } = await this.db.from("tours").select("data").order("created_at");
    if (error) throw error;
    return (data ?? []).map((r) => r.data as Tour);
  }
  async saveTour(tour: Tour) {
    const { error } = await this.db.from("tours").upsert({ id: tour.id, data: tour, updated_at: new Date().toISOString() });
    if (error) throw error;
  }
  async getVisit(id: string) {
    const { data, error } = await this.db.from("visits").select("data").eq("id", id).maybeSingle();
    if (error) throw error;
    return (data?.data as Visit) ?? null;
  }
  async listVisits(tourId?: string, limit = 50) {
    let q = this.db.from("visits").select("data").order("created_at", { ascending: false }).limit(limit);
    if (tourId) q = q.eq("tour_id", tourId);
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []).map((r) => r.data as Visit);
  }
  async saveVisit(visit: Visit) {
    const { error } = await this.db.from("visits").upsert({
      id: visit.id,
      tour_id: visit.tourId,
      status: visit.status,
      created_at: visit.createdAt,
      data: visit,
    });
    if (error) throw error;
  }
}

const g = globalThis as unknown as { __vourStore?: Store };

export function isDemoMode(): boolean {
  return !(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getStore(): Store {
  if (!g.__vourStore) {
    g.__vourStore = isDemoMode()
      ? new MemoryStore()
      : new SupabaseStore(
          createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
            auth: { persistSession: false },
          }),
        );
  }
  return g.__vourStore;
}

/** Loads a visit and saves it back if its time window has run out. */
export async function loadVisit(id: string): Promise<Visit | null> {
  const store = getStore();
  const v = await store.getVisit(id);
  if (!v) return null;
  const fresh = applyExpiry(v);
  if (fresh !== v) await store.saveVisit(fresh);
  return fresh;
}
