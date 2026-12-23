"use client";

// Liana's side of Vour: approve visitors, watch live tours, read feedback,
// and edit tours and safety settings. Styled like the deck's backend slides.

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import QRCode from "qrcode";
import type { CardStep, IconName, MoveStep, Reaction, Tour, TourStep, Visit } from "@/lib/types";
import { customRoom, type Destination, DIRECTIONS, MOVE_ICONS, moveStepFor, ROOMS } from "@/lib/destinations";
import { applyTheme, getTheme, inkFor, nextCardColors, THEMES, type Theme } from "@/lib/themes";
import { CARD_LIBRARY, CATEGORIES, POPULAR, searchCards, searchRooms, SOURCES, type Category, type LibraryCard } from "@/lib/cardLibrary";
import { Icon, ICON_NAMES } from "./Icon";
import { themeVars } from "./themeStyle";
import { Wordmark } from "./Logo";

type AgentVisit = Omit<Visit, "codeHash" | "visitorToken"> & { where: string | null };

type View =
  | { name: "home" }
  | { name: "request"; id: string }
  | { name: "activity" }
  | { name: "tours" }
  | { name: "tour"; id: string }
  | { name: "edit"; id: string }
  | { name: "create" };

const LIVE = ["approved", "touring"];

function fmtTime(iso: string | null) {
  return iso ? new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";
}
function fmtWhen(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86400_000);
  const time = fmtTime(iso);
  if (d.toDateString() === today.toDateString()) return `Today ${time}`;
  if (d.toDateString() === yesterday.toDateString()) return `Yesterday ${time}`;
  return `${d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })} ${time}`;
}
function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

export function AgentApp({ baseUrl }: { baseUrl: string }) {
  const [view, setView] = useState<View>({ name: "home" });
  const [tours, setTours] = useState<Tour[]>([]);
  const [visits, setVisits] = useState<AgentVisit[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/agent/overview", { cache: "no-store" });
    if (res.status === 401) {
      window.location.href = "/agent/login";
      return;
    }
    const data = await res.json();
    setTours(data.tours ?? []);
    setVisits(data.visits ?? []);
    setLoaded(true);
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, [refresh]);

  const go = (v: View) => {
    setError(null);
    setView(v);
    window.scrollTo(0, 0);
  };

  async function act(id: string, action: "approve" | "decline" | "end") {
    setError(null);
    const res = await fetch(`/api/agent/visits/${id}/${action}`, { method: "POST" });
    if (!res.ok) setError((await res.json().catch(() => ({}))).error || "That didn't work.");
    await refresh();
  }

  async function saveTour(t: Tour, isNew = false): Promise<Tour | null> {
    setError(null);
    const res = await fetch(isNew ? "/api/agent/tours" : `/api/agent/tours/${t.id}`, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(t),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Couldn't save.");
      return null;
    }
    await refresh();
    return data.tour;
  }

  async function logout() {
    await fetch("/api/agent/logout", { method: "POST" });
    window.location.href = "/";
  }

  const pending = visits.filter((v) => v.status === "pending");
  const live = visits.filter((v) => LIVE.includes(v.status));
  const helpNeeded = live.filter((v) => v.helpRequestedAt);
  const tourOf = (id: string) => tours.find((t) => t.id === id);
  const agentName = tours[0]?.agentName ?? "Agent";
  const errBox = error ? <p role="alert" style={{ color: "#9b1c00", fontWeight: 700, margin: 0 }}>{error}</p> : null;

  return (
    <main className="phone agent">
      <header className="top">
        <div className="avatar" aria-hidden="true">{initials(agentName)}</div>
        <button onClick={() => go({ name: "home" })} style={{ background: "none", border: 0, cursor: "pointer" }} aria-label="Home">
          <Wordmark size={22} color="var(--clay)" />
        </button>
        <button onClick={logout} className="back" style={{ color: "#1b1b1b", fontSize: 13 }}>Log out</button>
      </header>

      {view.name === "home" && (
        <div className="page" style={{ gap: 16, paddingTop: 12 }}>
          {helpNeeded.map((v) => (
            <button key={`h${v.id}`} className="alert-row" onClick={() => go({ name: "activity" })} style={{ background: "var(--tomato)", color: "#fff" }}>
              <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: "50%", background: "#fff", flexShrink: 0 }} />
              <span style={{ flex: 1 }}>
                <b style={{ fontSize: 15, display: "block" }}>{v.name} asked for help</b>
                <span style={{ fontSize: 13 }}>{fmtTime(v.helpRequestedAt)} · {v.phone}</span>
              </span>
              <b>View</b>
            </button>
          ))}
          {pending.map((v) => (
            <button key={v.id} className="alert-row" onClick={() => go({ name: "request", id: v.id })} style={{ background: "var(--forest)", color: "var(--cream)" }}>
              <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: "50%", background: "var(--sun)", flexShrink: 0 }} />
              <span style={{ flex: 1 }}>
                <b style={{ fontSize: 15, display: "block" }}>Entry request: {v.name}</b>
                <span style={{ fontSize: 13 }}>{tourOf(v.tourId)?.address} · phone verified</span>
              </span>
              <b>Review</b>
            </button>
          ))}
          {live.map((v) => (
            <button key={v.id} className="alert-row" onClick={() => go({ name: "activity" })} style={{ background: "var(--teal)", color: "#06302c" }}>
              <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: "50%", background: "#06302c", flexShrink: 0 }} />
              <span style={{ flex: 1 }}>
                <b style={{ fontSize: 15, display: "block" }}>{v.name} {v.status === "touring" ? "is touring now" : "is approved"}</b>
                <span style={{ fontSize: 13 }}>{v.where ?? "Heading in"} · window ends {fmtTime(v.windowEndsAt)}</span>
              </span>
              <b>View</b>
            </button>
          ))}
          <h1 className="h" style={{ fontSize: 38, lineHeight: 1, textAlign: "center", fontStyle: "italic", margin: "28px 0 18px" }}>
            Welcome to your tour manager!
          </h1>
          <button className="ob" onClick={() => go({ name: "create" })}>CREATE TOUR</button>
          <button className="ob" onClick={() => go({ name: "tours" })}>MANAGE TOURS</button>
          <button className="ob" onClick={() => go({ name: "activity" })}>VIEW ACTIVITY</button>
          {!loaded && <p className="sm" style={{ textAlign: "center" }}>Loading...</p>}
          <p className="sm" style={{ textAlign: "center" }}>New requests appear here by themselves.</p>
        </div>
      )}

      {view.name === "request" && (() => {
        const v = visits.find((x) => x.id === view.id);
        if (!v) return <Missing onBack={() => go({ name: "home" })} />;
        const t = tourOf(v.tourId);
        const past = visits.filter((x) => x.phone === v.phone && x.id !== v.id && x.status === "checked_out").length;
        return (
          <div className="page" style={{ gap: 14 }}>
            <button className="back" onClick={() => go({ name: "home" })}>&lt;- Back</button>
            <h1 className="h" style={{ fontSize: 34, lineHeight: 1 }}>Entry request</h1>
            <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div className="h" style={{ fontSize: 22 }}>{v.name}</div>
              <div className="row"><span>Phone</span><b>{v.phone}</b></div>
              <div className="row"><span>Verified</span><b>{v.events.some((e) => e.text.startsWith("Phone verified")) ? "Yes, by text code" : "Not required"}</b></div>
              <div className="row"><span>Email</span><b style={{ wordBreak: "break-all", textAlign: "right" }}>{v.email}</b></div>
              <div className="row"><span>Visitor type</span><b>{v.visitorType === "realtor" ? "Realtor" : "Potential buyer"}</b></div>
              <div className="row"><span>Past Vour tours</span><b>{past ? `${past}, no issues` : "First visit"}</b></div>
            </div>
            <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <b>{t?.address}</b>
              <div className="sm">Requested {fmtTime(v.createdAt)} · {t?.windowMinutes}-minute window · access closes at check-out</div>
            </div>
            {errBox}
            {v.status === "pending" ? (
              <>
                <button className="ob forest" onClick={async () => { await act(v.id, "approve"); go({ name: "activity" }); }}>APPROVE AND SEND CODE</button>
                <button className="ob ghost" onClick={async () => { await act(v.id, "decline"); go({ name: "home" }); }}>DECLINE</button>
              </>
            ) : (
              <p className="sm">This request is now: {v.status.replace("_", " ")}.</p>
            )}
          </div>
        );
      })()}

      {view.name === "activity" && (
        <div className="page">
          <button className="back" onClick={() => go({ name: "home" })}>&lt;- Back</button>
          <h1 className="h" style={{ fontSize: 34, lineHeight: 1 }}>Activity</h1>
          {errBox}
          {live.map((v) => (
            <div key={v.id} className="panel" style={{ background: "var(--teal)", color: "#06302c", display: "flex", flexDirection: "column", gap: 8 }}>
              <div className="row"><b style={{ fontSize: 16 }}>Live: {v.name}</b><span style={{ fontSize: 13, fontWeight: 700 }}>ends {fmtTime(v.windowEndsAt)}</span></div>
              <div className="sm" style={{ color: "#06302c" }}>{tourOf(v.tourId)?.address}{v.where ? ` · ${v.where}` : ""}</div>
              <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 4, fontSize: 14 }}>
                {v.events.map((e, i) => <li key={i}>{fmtTime(e.at)} {e.text}</li>)}
              </ol>
              <div style={{ display: "flex", gap: 8 }}>
                <a href={`sms:${v.phone}`} style={{ flex: 1, minHeight: 44, borderRadius: 12, border: "2px solid #06302c", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, textDecoration: "none" }}>
                  Text {v.name.split(" ")[0]}
                </a>
                <button onClick={() => act(v.id, "end")} style={{ flex: 1, minHeight: 44, borderRadius: 12, border: 0, background: "#06302c", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                  End tour
                </button>
              </div>
            </div>
          ))}
          <h2 className="h" style={{ fontSize: 20, marginTop: 6 }}>Recent visits</h2>
          {visits.filter((v) => !LIVE.includes(v.status) && v.status !== "verifying").map((v) => <VisitCard key={v.id} v={v} address={tourOf(v.tourId)?.address} />)}
          {visits.length === 0 && loaded && <p className="sm">No visits yet.</p>}
        </div>
      )}

      {view.name === "tours" && (
        <div className="page">
          <button className="back" onClick={() => go({ name: "home" })}>&lt;- Back</button>
          <h1 className="h" style={{ fontSize: 34, lineHeight: 1 }}>Your tours</h1>
          {tours.map((t) => {
            const count = visits.filter((v) => v.tourId === t.id && v.status === "checked_out").length;
            return (
              <button key={t.id} className="panel row" onClick={() => go({ name: "tour", id: t.id })}
                style={{ border: 0, cursor: "pointer", textAlign: "left", font: "inherit", color: "inherit" }}>
                <span><b>{t.address}</b><span className="sm" style={{ display: "block" }}>{t.steps.length} cards · {count} completed visits</span></span>
                <span className="tag" style={{ background: t.active ? "var(--forest)" : "#8a8270" }}>{t.active ? "Open" : "Paused"}</span>
              </button>
            );
          })}
          <button className="ob" onClick={() => go({ name: "create" })}>CREATE TOUR</button>
        </div>
      )}

      {view.name === "tour" && (() => {
        const t = tourOf(view.id);
        if (!t) return <Missing onBack={() => go({ name: "tours" })} />;
        return <TourDetail key={t.id} tour={t} baseUrl={baseUrl} visitCount={visits.filter((v) => v.tourId === t.id).length}
          onBack={() => go({ name: "tours" })} onEdit={() => go({ name: "edit", id: t.id })} onSave={saveTour} error={errBox} />;
      })()}

      {view.name === "edit" && (() => {
        const t = tourOf(view.id);
        if (!t) return <Missing onBack={() => go({ name: "tours" })} />;
        return <TourEditor key={t.id} tour={t} onBack={() => go({ name: "tour", id: t.id })} error={errBox}
          onSave={async (next) => { if (await saveTour(next)) go({ name: "tour", id: t.id }); }} />;
      })()}

      {view.name === "create" && (
        <CreateTour agentName={agentName} agentPhone={tours[0]?.agentPhone ?? ""} brokerage={tours[0]?.brokerage ?? ""}
          onBack={() => go({ name: "home" })} error={errBox}
          onCreate={async (t) => { const saved = await saveTour(t, true); if (saved) go({ name: "edit", id: saved.id }); }} />
      )}
    </main>
  );
}

function Missing({ onBack }: { onBack: () => void }) {
  return (
    <div className="page">
      <button className="back" onClick={onBack}>&lt;- Back</button>
      <p>That item is no longer here.</p>
    </div>
  );
}

const REACTION_LABELS: [Reaction, string][] = [["love", "Loved"], ["question", "Had questions about"], ["pass", "Not for them"]];

function VisitCard({ v, address }: { v: AgentVisit; address?: string }) {
  const f = v.feedback;
  const tag =
    v.status === "declined" ? ["Declined", "#8a8270"]
    : v.status === "ended" ? ["You ended it", "#6b3a9b"]
    : v.status === "expired" ? ["No check-out", "#9b1c00"]
    : f?.wantsFollowUp ? ["Wants follow-up", "var(--clay)"]
    : f?.hasRealtor ? ["Has a realtor", "var(--forest)"]
    : ["Checked out OK", "var(--blue)"];
  const [open, setOpen] = useState(false);
  return (
    <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div className="row"><b>{v.name}</b><span className="sm">{fmtWhen(v.createdAt)}</span></div>
      <div className="row">
        <span className="sm">{f ? `Home ${f.homeRating}/5 · Tour ${f.tourRating}/5` : address}</span>
        <span className="tag" style={{ background: tag[1] }}>{tag[0]}</span>
      </div>
      {f?.standout && <div style={{ fontSize: 14, fontStyle: "italic" }}>&ldquo;{f.standout}&rdquo;</div>}
      {REACTION_LABELS.map(([kind, label]) => {
        const cards = (v.reactions ?? []).filter((r) => r.reaction === kind);
        return cards.length > 0 && (
          <div key={kind} style={{ fontSize: 14 }}>
            <b>{label}:</b> {cards.map((r) => `${r.title} (${r.point})`).join(", ")}
          </div>
        );
      })}
      {f?.sellerQuestions && <div style={{ fontSize: 14 }}><b>Questions or comments:</b> {f.sellerQuestions}</div>}
      {f && (
        <button className="back" onClick={() => setOpen(!open)} style={{ fontSize: 13, minHeight: 32 }}>{open ? "Hide details" : "More details"}</button>
      )}
      {open && f && (
        <div style={{ fontSize: 14, display: "flex", flexDirection: "column", gap: 6 }}>
          {f.couldBeBetter && <div><b>Could be better:</b> {f.couldBeBetter}</div>}
          <div className="sm">{v.phone}{v.email ? ` · ${v.email}` : ""}</div>
        </div>
      )}
    </div>
  );
}

// ---------- Tour detail: QR sign, points, safety toggles, settings ----------

function Toggle({ on }: { on: boolean }) {
  return (
    <span className="toggle" aria-hidden="true" style={{ background: on ? "var(--forest)" : "#b9b2a0" }}>
      <span style={{ left: on ? 21 : 3 }} />
    </span>
  );
}

function TourDetail({ tour, baseUrl, visitCount, onBack, onEdit, onSave, error }: {
  tour: Tour; baseUrl: string; visitCount: number; onBack: () => void; onEdit: () => void;
  onSave: (t: Tour) => Promise<Tour | null>; error: React.ReactNode;
}) {
  const url = `${baseUrl.replace(/\/$/, "")}/t/${tour.id}`;
  const [qr, setQr] = useState("");
  const [settings, setSettings] = useState({
    doorCode: tour.doorCode, windowMinutes: tour.windowMinutes, agentName: tour.agentName, agentPhone: tour.agentPhone, brokerage: tour.brokerage,
  });
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#1b1b1b", light: "#ffffff" } }).then(setQr).catch(() => setQr(""));
  }, [url]);

  const points: { name: string; cards: string[]; color: string }[] = [];
  for (const s of tour.steps) {
    if (s.type !== "card") continue;
    const last = points[points.length - 1];
    if (last && last.name === s.point) last.cards.push(s.title);
    else points.push({ name: s.point, cards: [s.title], color: s.bg });
  }

  const rules: [keyof Tour["rules"], string][] = [
    ["requirePhoneVerification", "Require phone verification"],
    ["approveEachVisitor", "Approve each visitor myself"],
    ["alertOnStartAndCheckout", "Text me at start and check-out"],
    ["requirePhotoId", "Require photo ID (coming later)"],
  ];

  function printSign() {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!doctype html><title>Vour sign</title><body style="font-family:sans-serif;text-align:center;padding:40px">
      <h1 style="font-size:48px;margin:0 0 8px">Tour this home</h1><p style="font-size:22px;margin:0 0 24px">${tour.address.replace(/</g, "&lt;")}</p>
      <div style="width:360px;margin:0 auto">${qr}</div><p style="font-size:20px">Scan with your phone camera to start your self-guided tour.</p>
      <p style="font-size:14px;color:#555">${url}</p><script>setTimeout(()=>print(),300)</script></body>`);
    w.document.close();
  }

  return (
    <div className="page">
      <button className="back" onClick={onBack}>&lt;- Back</button>
      <h1 className="h" style={{ fontSize: 34, lineHeight: 1 }}>{tour.address}</h1>
      <div className="sm">Self-guided · {tour.steps.length} cards · {visitCount} visits</div>
      <button className="panel row" onClick={() => onSave({ ...tour, active: !tour.active })}
        style={{ border: 0, cursor: "pointer", font: "inherit", color: "inherit", minHeight: 52, textAlign: "left" }} aria-pressed={tour.active}>
        <span><b>{tour.active ? "Open for tours" : "Paused"}</b><span className="sm" style={{ display: "block" }}>Visitors can only start a tour while this is on.</span></span>
        <Toggle on={tour.active} />
      </button>
      <div className="panel" style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div style={{ width: 72, height: 72, flexShrink: 0 }} role="img" aria-label="Tour QR code" dangerouslySetInnerHTML={{ __html: qr }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <b>Door sign</b>
          <div className="sm" style={{ wordBreak: "break-all" }}>{url}</div>
          <div style={{ display: "flex", gap: 12 }}>
            <button className="back" onClick={printSign} style={{ fontSize: 14 }}>Print sign</button>
            <a className="back" href={`/t/${tour.id}`} target="_blank" rel="noreferrer" style={{ fontSize: 14, display: "flex", alignItems: "center" }}>Preview</a>
          </div>
        </div>
      </div>

      <TourStyleSection tour={tour} onSave={onSave} />

      <div className="row" style={{ marginTop: 4 }}>
        <h2 className="h" style={{ fontSize: 20 }}>Tour points</h2>
        <button className="back" onClick={onEdit}>Edit cards</button>
      </div>
      {points.map((p, i) => (
        <div key={i} className="panel row">
          <div><b>{p.name}</b><div className="sm">{p.cards.join(", ")}</div></div>
          <span aria-hidden="true" style={{ width: 22, height: 22, borderRadius: 6, background: p.color, flexShrink: 0 }} />
        </div>
      ))}
      {points.length === 0 && <p className="sm">No cards yet. Tap Edit cards to add some.</p>}

      <h2 className="h" style={{ fontSize: 20, marginTop: 4 }}>Unattended safety</h2>
      {rules.map(([key, label]) => (
        <button key={key} className="panel row" aria-pressed={tour.rules[key]}
          onClick={() => onSave({ ...tour, rules: { ...tour.rules, [key]: !tour.rules[key] } })}
          style={{ border: 0, cursor: "pointer", font: "400 15px var(--font-lato)", textAlign: "left", minHeight: 52, color: "#1b1b1b" }}>
          <span>{label}</span>
          <Toggle on={tour.rules[key]} />
        </button>
      ))}

      <h2 className="h" style={{ fontSize: 20, marginTop: 4 }}>Access and contact</h2>
      <form className="panel" style={{ display: "flex", flexDirection: "column", gap: 8 }}
        onSubmit={async (e) => { e.preventDefault(); if (await onSave({ ...tour, ...settings })) { setSaved(true); setTimeout(() => setSaved(false), 2000); } }}>
        <label htmlFor="dc" style={{ fontWeight: 700, fontSize: 14 }}>Door or lockbox code</label>
        <input id="dc" className="afld" value={settings.doorCode} onChange={(e) => setSettings({ ...settings, doorCode: e.target.value })} />
        <span className="sm">Only shown to visitors you approve, during their window. Change it on the lock between showings when you can. Leave it blank if visitors won&apos;t need one, and they won&apos;t be asked to lock up.</span>
        <label htmlFor="wm" style={{ fontWeight: 700, fontSize: 14 }}>Tour window (minutes)</label>
        <input id="wm" className="afld" type="number" min={10} max={240} value={settings.windowMinutes}
          onChange={(e) => setSettings({ ...settings, windowMinutes: Number(e.target.value) })} />
        <label htmlFor="an" style={{ fontWeight: 700, fontSize: 14 }}>Your name (shown to visitors)</label>
        <input id="an" className="afld" value={settings.agentName} onChange={(e) => setSettings({ ...settings, agentName: e.target.value })} />
        <label htmlFor="br" style={{ fontWeight: 700, fontSize: 14 }}>Brokerage</label>
        <input id="br" className="afld" value={settings.brokerage} onChange={(e) => setSettings({ ...settings, brokerage: e.target.value })} />
        <label htmlFor="ap" style={{ fontWeight: 700, fontSize: 14 }}>Your mobile for alerts (not shown to visitors)</label>
        <input id="ap" className="afld" type="tel" placeholder="+18015550134" value={settings.agentPhone} onChange={(e) => setSettings({ ...settings, agentPhone: e.target.value })} />
        {error}
        <button className="ob forest" type="submit">{saved ? "SAVED" : "SAVE"}</button>
      </form>
    </div>
  );
}

// ---------- Tour editor ----------

/** The style of the tour being edited, so colour pickers can offer its colours first. */
const EditingTheme = createContext<Theme>(THEMES[0]);

const PALETTE = ["#3B10F0", "#EE9A4A", "#F7C748", "#2EF0F0", "#F21BEA", "#5BD66B", "#58C9C9", "#8E1BEF", "#2EC4B6", "#2A5BF5", "#F2481F", "#D9531E", "#2F4A2B", "#000000", "#EFEBDA", "#FFFFFF"];

function newId() {
  return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

function Swatches({ label, value, onChange }: { label: string; value: string; onChange: (c: string) => void }) {
  const theme = useContext(EditingTheme);
  const colors = [...new Set([...theme.cards.flatMap((c) => [c.color, c.ink]), ...theme.rooms, ...theme.moves, ...PALETTE].map((c) => c.toUpperCase()))];
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{label}</legend>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {colors.map((c) => (
          <button key={c} type="button" onClick={() => onChange(c)} aria-label={c} aria-pressed={value.toUpperCase() === c}
            style={{ width: 28, height: 28, borderRadius: 8, background: c, cursor: "pointer", border: value.toUpperCase() === c ? "3px solid #1b1b1b" : "1px solid #b9b2a0" }} />
        ))}
      </div>
    </fieldset>
  );
}

/** Colour pickers, tucked away until the agent wants them. The dots show the current colours. */
function ColorOptions({ current, children }: { current: string[]; children: React.ReactNode }) {
  return (
    <details className="colors">
      <summary>
        <span style={{ flex: 1 }}>Change colours</span>
        {current.map((c, i) => <span key={i} aria-hidden="true" style={{ width: 20, height: 20, borderRadius: 6, background: c, border: "1px solid #b9b2a0" }} />)}
        <span className="chevron" aria-hidden="true">▾</span>
      </summary>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "4px 14px 14px" }}>{children}</div>
    </details>
  );
}

function StepEditor({ step, onChange, onRemove, onMove, first, last }: {
  step: TourStep; onChange: (s: TourStep) => void; onRemove: () => void; onMove: (d: -1 | 1) => void; first: boolean; last: boolean;
}) {
  const [open, setOpen] = useState(false);
  const summary = step.type === "card" ? `${step.point}: ${step.title}` : step.type === "move" ? `Go: ${step.destination || step.title}` : `Prompt: ${step.title}`;
  const sw = step.type === "card" ? step.color : step.bg;
  return (
    <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div className="row">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
          style={{ display: "flex", gap: 10, alignItems: "center", background: "none", border: 0, cursor: "pointer", font: "inherit", textAlign: "left", flex: 1, minHeight: 44, padding: 0 }}>
          <span aria-hidden="true" style={{ width: 22, height: 22, borderRadius: 6, background: sw, border: "1px solid #b9b2a0", flexShrink: 0 }} />
          <b>{summary}</b>
        </button>
        <button type="button" className="back" disabled={first} onClick={() => onMove(-1)} aria-label="Move up" style={{ color: "#1b1b1b", padding: "0 6px" }}>↑</button>
        <button type="button" className="back" disabled={last} onClick={() => onMove(1)} aria-label="Move down" style={{ color: "#1b1b1b", padding: "0 6px" }}>↓</button>
      </div>
      {open && (
        <>
          {step.type === "card" && (
            <>
              <RoomField value={step.point} onChange={(point) => onChange({ ...step, point })} />
              <label style={{ fontWeight: 700, fontSize: 13 }}>Card title<input className="afld" value={step.title} onChange={(e) => onChange({ ...step, title: e.target.value })} /></label>
              <label style={{ fontWeight: 700, fontSize: 13 }}>Fun fact<textarea className="afld" value={step.body} onChange={(e) => onChange({ ...step, body: e.target.value })} /></label>
              <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                <legend style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Icon</legend>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {ICON_NAMES.filter((n) => !["stairs", "stairs-down", "door"].includes(n)).map((n) => (
                    <button key={n} type="button" onClick={() => onChange({ ...step, icon: n as IconName })} aria-label={n} aria-pressed={step.icon === n}
                      style={{ width: 44, height: 44, borderRadius: 10, cursor: "pointer", background: step.icon === n ? "var(--forest)" : "#fff", color: step.icon === n ? "#fff" : "#1b1b1b", border: "1px solid #b9b2a0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon name={n as IconName} size={28} />
                    </button>
                  ))}
                </div>
              </fieldset>
              <ColorOptions current={[step.color, step.ink, step.bg]}>
                <Swatches label="Card colour" value={step.color} onChange={(c) => onChange({ ...step, color: c })} />
                <Swatches label="Card text colour" value={step.ink} onChange={(c) => onChange({ ...step, ink: c })} />
                <Swatches label="Background" value={step.bg} onChange={(c) => onChange({ ...step, bg: c })} />
              </ColorOptions>
              <CardPreview step={step} />
            </>
          )}
          {step.type === "move" && <MoveFields step={step} onChange={onChange} />}
          {step.type === "prompt" && (
            <>
              <label style={{ fontWeight: 700, fontSize: 13 }}>Big line<textarea className="afld" value={step.title} onChange={(e) => onChange({ ...step, title: e.target.value })} /></label>
              <label style={{ fontWeight: 700, fontSize: 13 }}>Second line<textarea className="afld" value={step.subtitle} onChange={(e) => onChange({ ...step, subtitle: e.target.value })} /></label>
              <ColorOptions current={[step.bg]}>
                <Swatches label="Background" value={step.bg} onChange={(c) => onChange({ ...step, bg: c })} />
              </ColorOptions>
            </>
          )}
          <button type="button" className="back" onClick={onRemove} style={{ color: "#9b1c00" }}>Remove</button>
        </>
      )}
    </div>
  );
}

const ALL_PLACES = [...DIRECTIONS, ...ROOMS];

function MoveFields({ step, onChange }: { step: MoveStep; onChange: (s: TourStep) => void }) {
  const known = ALL_PLACES.find((d) => d.name === step.destination);
  const [custom, setCustom] = useState(!known);
  return (
    <>
      <label style={{ fontWeight: 700, fontSize: 13 }}>Where to
        <select className="afld" value={custom ? "__custom" : step.destination}
          onChange={(e) => {
            if (e.target.value === "__custom") { setCustom(true); return; }
            setCustom(false);
            const d = ALL_PLACES.find((x) => x.name === e.target.value)!;
            onChange({ ...moveStepFor(d, step.id), question: step.question, bg: step.bg });
          }}>
          <optgroup label="Directions">{DIRECTIONS.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}</optgroup>
          <optgroup label="Rooms">{ROOMS.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}</optgroup>
          <option value="__custom">Another room (type it)</option>
        </select>
      </label>
      {custom && (
        <label style={{ fontWeight: 700, fontSize: 13 }}>Room name
          <input className="afld" value={step.destination ?? ""} placeholder="e.g. Office"
            onChange={(e) => onChange({ ...step, destination: e.target.value, title: customRoom(e.target.value).title })} />
        </label>
      )}
      <label style={{ fontWeight: 700, fontSize: 13 }}>Headline<input className="afld" value={step.title} onChange={(e) => onChange({ ...step, title: e.target.value })} /></label>
      <label style={{ fontWeight: 700, fontSize: 13 }}>Question<input className="afld" value={step.question} onChange={(e) => onChange({ ...step, question: e.target.value })} /></label>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Icon</legend>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {MOVE_ICONS.map((n) => (
            <button key={n} type="button" onClick={() => onChange({ ...step, icon: n })} aria-label={n} aria-pressed={step.icon === n}
              style={{ width: 44, height: 44, borderRadius: 10, cursor: "pointer", background: step.icon === n ? "var(--forest)" : "#fff", color: step.icon === n ? "#fff" : "#1b1b1b", border: "1px solid #b9b2a0", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={n} size={28} />
            </button>
          ))}
        </div>
      </fieldset>
      <ColorOptions current={[step.bg]}>
        <Swatches label="Background" value={step.bg} onChange={(c) => onChange({ ...step, bg: c })} />
      </ColorOptions>
      <div style={{ background: step.bg, borderRadius: 14, padding: 16, color: inkFor(step.bg), display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div className="h" style={{ fontSize: 20, textAlign: "center" }}>{step.title}</div>
        <Icon name={step.icon} size={56} />
        <div style={{ fontSize: 13, fontWeight: 700 }}>{step.question}</div>
      </div>
    </>
  );
}

/** Which room a highlight card belongs to: pick from the list or type one. */
function RoomField({ value, onChange }: { value: string; onChange: (room: string) => void }) {
  const [custom, setCustom] = useState(!ROOMS.some((r) => r.name === value));
  return (
    <>
      <label style={{ fontWeight: 700, fontSize: 13 }}>Room
        <select className="afld" value={custom ? "__custom" : value}
          onChange={(e) => {
            const other = e.target.value === "__custom";
            setCustom(other);
            if (!other) onChange(e.target.value);
          }}>
          {ROOMS.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
          <option value="__custom">Another room (type it)</option>
        </select>
      </label>
      {custom && (
        <label style={{ fontWeight: 700, fontSize: 13 }}>Room name
          <input className="afld" value={value} placeholder="e.g. Sunroom" onChange={(e) => onChange(e.target.value)} />
        </label>
      )}
    </>
  );
}

/** The one general room card. The agent chooses which room it is for. */
function RoomCard({ onAdd, bg }: { onAdd: (room: Destination) => void; bg: string }) {
  const [choice, setChoice] = useState(ROOMS[0].name);
  const [name, setName] = useState("");
  const isCustom = choice === "__custom";
  const room = isCustom ? customRoom(name) : ROOMS.find((r) => r.name === choice)!;
  return (
    <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <span aria-hidden="true" style={{ width: 56, height: 64, borderRadius: 12, background: bg, color: inkFor(bg), display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon name={room.icon} size={34} />
        </span>
        <div>
          <label htmlFor="room-pick" style={{ fontWeight: 700 }}>Room card</label>
          <div className="sm">Sends visitors to a room. Highlights you add next go with it.</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <select id="room-pick" className="afld" value={choice} onChange={(e) => setChoice(e.target.value)} style={{ flex: 1, minWidth: 0 }}>
          {ROOMS.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
          <option value="__custom">Another room...</option>
        </select>
        <button type="button" className="ob forest" style={{ width: 96, fontSize: 14 }} disabled={isCustom && !name.trim()}
          onClick={() => { onAdd(room); setName(""); }}>ADD</button>
      </div>
      {isCustom && (
        <input className="afld" aria-label="Room name" placeholder="Room name, e.g. Sunroom" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
      )}
    </div>
  );
}

type NewCard = Pick<LibraryCard, "label" | "icon" | "body">;

/** Searchable library of highlight cards. */
function CardLibrary({ room, onAdd, onAddRoom }: { room: string; onAdd: (c: NewCard) => void; onAddRoom: (r: Destination) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "Popular">("Popular");
  const theme = useContext(EditingTheme);
  const q = query.trim();
  const rooms = q ? searchRooms(q, ROOMS) : [];
  const cards = q ? searchCards(q)
    : category === "Popular" ? POPULAR.map((l) => CARD_LIBRARY.find((c) => c.label === l)!)
    : CARD_LIBRARY.filter((c) => c.category === category);
  const tile: React.CSSProperties = {
    border: "1px solid #b9b2a0", borderRadius: 14, background: "#fff", color: "#1b1b1b", cursor: "pointer", padding: 10, minHeight: 64,
    font: "inherit", textAlign: "left", display: "flex", gap: 10, alignItems: "center", minWidth: 0,
  };
  const chip = (icon: IconName, i: number) => {
    const c = theme.cards[i % theme.cards.length];
    return (
      <span aria-hidden="true" style={{ width: 40, height: 48, borderRadius: 8, background: c.color, color: c.ink, border: "1px solid rgba(0,0,0,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon name={icon} size={26} />
      </span>
    );
  };
  return (
    <section aria-label="Highlight cards" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <label htmlFor="card-search" style={{ fontWeight: 700, fontSize: 14, marginTop: 6 }}>Highlight cards</label>
      <p className="sm" style={{ margin: "-6px 0 0" }}>Tap one to add it to <b>{room}</b>. You can change the room and wording after.</p>
      <input id="card-search" className="afld" type="search" autoComplete="off" placeholder="Search cards, e.g. pool or countertops" value={query} onChange={(e) => setQuery(e.target.value)} />
      {!q && (
        <div role="group" aria-label="Card categories" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {(["Popular", ...CATEGORIES] as const).map((c) => (
            <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}
              style={{ minHeight: 40, borderRadius: 999, padding: "0 14px", cursor: "pointer", font: "inherit", fontSize: 13, fontWeight: 700, border: "1px solid var(--brown)", background: category === c ? "var(--forest)" : "transparent", color: category === c ? "var(--cream)" : "var(--brown)" }}>
              {c}
            </button>
          ))}
        </div>
      )}
      {q && <div className="sm" role="status">{cards.length + rooms.length === 0 ? `No cards match "${q}". You can make your own below.` : `${cards.length + rooms.length} found`}</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
        {rooms.map((r, i) => (
          <button key={`room-${r.name}`} type="button" onClick={() => onAddRoom(r)} style={tile}>
            {chip(r.icon, i)}
            <span style={{ minWidth: 0 }}><b style={{ fontSize: 14 }}>{r.name}</b><span className="sm" style={{ display: "block", fontSize: 12 }}>Room card</span></span>
          </button>
        ))}
        {cards.map((c, i) => (
          <button key={c.label} type="button" onClick={() => onAdd(c)} style={tile}>
            {chip(c.icon, rooms.length + i)}
            <span style={{ minWidth: 0 }}>
              <b style={{ fontSize: 14 }}>{c.label}</b>
              {c.stat && <span className="sm" style={{ display: "block", fontSize: 12 }}>{c.stat.text} ({SOURCES[c.stat.source].label})</span>}
            </span>
          </button>
        ))}
      </div>
      <button type="button" className="ob ghost" style={{ fontSize: 14 }}
        onClick={() => onAdd({ label: q ? q.slice(0, 60) : "Your highlight", icon: "star", body: "Take a closer look at this one." })}>
        {q ? `+ MAKE A "${q.slice(0, 60)}" CARD` : "+ BLANK CARD"}
      </button>
      <p className="sm" style={{ margin: 0 }}>Figures are from Zillow&apos;s national research and only you see them. They show what tends to go with a feature, not what it will add to this home.</p>
    </section>
  );
}

function CardPreview({ step }: { step: CardStep }) {
  return (
    <div style={{ background: step.bg, borderRadius: 14, padding: 16, display: "flex", justifyContent: "center" }}>
      <div style={{ width: 170, aspectRatio: "3 / 4", background: step.color, color: step.ink, borderRadius: 14, padding: 12, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, textAlign: "center" }}>
        <Icon name={step.icon} size={48} />
        <div className="h" style={{ fontSize: 16 }}>{step.title}</div>
        <div style={{ fontSize: 10, lineHeight: 1.3 }}>{step.body}</div>
      </div>
    </div>
  );
}

function TourEditor({ tour, onBack, onSave, error }: { tour: Tour; onBack: () => void; onSave: (t: Tour) => Promise<void>; error: React.ReactNode }) {
  const [steps, setSteps] = useState<TourStep[]>(tour.steps);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState("");
  const lastPoint = [...steps].reverse().find((s) => s.type === "card") as CardStep | undefined;
  const theme = getTheme(tour.themeId);
  const cardCount = steps.filter((s) => s.type === "card").length;
  const moveCount = steps.filter((s) => s.type === "move").length;
  const nextMoveBg = theme.moves[moveCount % theme.moves.length];
  const update = (i: number, s: TourStep) => {
    const old = steps[i];
    // A card moved to a room that already has cards takes on that room's background.
    if (s.type === "card" && old.type === "card" && s.point !== old.point) {
      const { point } = s;
      const mate = steps.find((x, j) => j !== i && x.type === "card" && x.point === point);
      if (mate) s = { ...s, bg: mate.bg };
    }
    setSteps(steps.map((x, j) => (j === i ? s : x)));
  };
  const move = (i: number, d: -1 | 1) => {
    const a = steps.slice();
    [a[i], a[i + d]] = [a[i + d], a[i]];
    setSteps(a);
  };
  // A new card goes with the room the visitor was just sent to (not a plain direction
  // like "Upstairs"), otherwise with the last card's room.
  const lastStep = steps[steps.length - 1];
  const sentToRoom = lastStep?.type === "move" && lastStep.destination && !DIRECTIONS.some((d) => d.name === lastStep.destination) ? lastStep : null;
  const room = sentToRoom?.destination ?? lastPoint?.point ?? "Entryway";
  const addStep = (s: TourStep, message: string) => {
    setSteps([...steps, s]);
    setAdded(message);
  };
  const addCard = (p: NewCard) => {
    const c = nextCardColors(theme, cardCount);
    // Cards in the same room share a background; a brand-new room gets the next colour in the style.
    const mate = steps.find((s) => s.type === "card" && s.point === room);
    const roomCount = new Set(steps.flatMap((s) => (s.type === "card" ? [s.point] : []))).size;
    addStep({
      type: "card", id: newId(), point: room, title: p.label, body: p.body, icon: p.icon,
      color: c.color, ink: c.ink, bg: mate?.bg ?? theme.rooms[roomCount % theme.rooms.length],
    }, `Added ${p.label} to ${room}.`);
  };
  const addRoom = (r: Destination) =>
    addStep({ ...moveStepFor(r, newId()), bg: nextMoveBg }, `Added the ${r.name} room card. Highlights you add next go there.`);

  return (
    <EditingTheme.Provider value={theme}>
    <div className="page">
      <button className="back" onClick={onBack}>&lt;- Back</button>
      <h1 className="h" style={{ fontSize: 34, lineHeight: 1 }}>Edit cards</h1>
      <p className="sm" style={{ margin: 0 }}>Style: <b>{theme.name}</b>. New cards use its colours.</p>
      <p className="sm" style={{ margin: 0 }}>Visitors see these in order. Tap one to edit it. Cards in the same room are grouped together.</p>
      {steps.map((s, i) => (
        <StepEditor key={s.id} step={s} first={i === 0} last={i === steps.length - 1}
          onChange={(n) => update(i, n)} onRemove={() => setSteps(steps.filter((_, j) => j !== i))} onMove={(d) => move(i, d)} />
      ))}
      <h2 className="h" style={{ fontSize: 24, marginTop: 10 }}>Add cards</h2>
      <RoomCard bg={nextMoveBg} onAdd={addRoom} />
      <CardLibrary room={room} onAdd={addCard} onAddRoom={addRoom} />
      <div style={{ fontWeight: 700, fontSize: 14, marginTop: 6 }}>Add a direction</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
        {DIRECTIONS.map((d) => (
          <button key={d.name} type="button" onClick={() => setSteps([...steps, { ...moveStepFor(d, newId()), bg: theme.id === "original" ? d.bg : nextMoveBg }])}
            style={{ minHeight: 76, borderRadius: 14, border: 0, background: theme.id === "original" ? d.bg : nextMoveBg, color: inkFor(theme.id === "original" ? d.bg : nextMoveBg), fontWeight: 700, fontSize: 13, cursor: "pointer", padding: 6, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
            <Icon name={d.icon} size={30} />
            Go {d.name.toLowerCase()}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" className="ob ghost" style={{ fontSize: 14 }}
          onClick={() => setSteps([...steps, { type: "prompt", id: newId(), title: "Take a moment and look around.", subtitle: "Could you imagine living here?", bg: theme.prompt }])}>
          + PROMPT
        </button>
      </div>
      {error}
      <div role="status" className="sm" style={{ position: "sticky", bottom: 12, zIndex: 2, alignSelf: "center" }}>
        {added && <span className="pill-dark" style={{ display: "inline-block" }}>{added}</span>}
      </div>
      <button className="ob forest" disabled={busy} onClick={async () => { setBusy(true); await onSave({ ...tour, steps }); setBusy(false); }}>
        {busy ? "SAVING..." : "SAVE CARDS"}
      </button>
    </div>
    </EditingTheme.Provider>
  );
}

function CreateTour({ agentName, agentPhone, brokerage, onBack, onCreate, error }: {
  agentName: string; agentPhone: string; brokerage: string; onBack: () => void; onCreate: (t: Tour) => Promise<void>; error: React.ReactNode;
}) {
  const [address, setAddress] = useState("");
  const [doorCode, setDoorCode] = useState("");
  const [themeId, setThemeId] = useState("original");
  const [busy, setBusy] = useState(false);
  return (
    <form className="page" onSubmit={async (e) => {
      e.preventDefault();
      setBusy(true);
      await onCreate({ address, doorCode, agentName, agentPhone, brokerage, themeId, active: false } as Tour);
      setBusy(false);
    }}>
      <button type="button" className="back" onClick={onBack}>&lt;- Back</button>
      <h1 className="h" style={{ fontSize: 34, lineHeight: 1 }}>New tour</h1>
      <label htmlFor="addr" style={{ fontWeight: 700, fontSize: 14 }}>Listing address</label>
      <input id="addr" className="afld" required placeholder="Street, city" value={address} onChange={(e) => setAddress(e.target.value)} />
      <label htmlFor="code" style={{ fontWeight: 700, fontSize: 14 }}>Door or lockbox code</label>
      <input id="code" className="afld" value={doorCode} onChange={(e) => setDoorCode(e.target.value)} />
      <span className="sm">Leave it blank if visitors won&apos;t need one, and they won&apos;t be asked to lock up.</span>
      <div style={{ fontWeight: 700, fontSize: 14, marginTop: 6 }}>Choose a style</div>
      <p className="sm" style={{ margin: "-6px 0 0" }}>Sets the colours, fonts and card shape visitors see. Pick one that suits the home. You can change it later.</p>
      <StylePicker value={themeId} onPick={setThemeId} />
      <p className="sm" style={{ margin: 0 }}>Next you&apos;ll add cards. The tour starts paused, so turn it on when it&apos;s ready.</p>
      {error}
      <button className="ob" type="submit" disabled={busy}>{busy ? "CREATING..." : "CREATE AND ADD CARDS"}</button>
    </form>
  );
}

// ---------- Tour style picker ----------

function StyleTile({ theme, selected, onPick }: { theme: Theme; selected: boolean; onPick: () => void }) {
  const t = theme.card.tilt;
  return (
    <button type="button" onClick={onPick} aria-pressed={selected}
      style={{ ...themeVars(theme), border: selected ? "3px solid #1b1b1b" : "1px solid #b9b2a0", borderRadius: 18, padding: 0, overflow: "hidden", cursor: "pointer", background: "#fff", textAlign: "left", display: "flex", flexDirection: "column" }}>
      <span aria-hidden="true" style={{ background: theme.rooms[0], height: 120, position: "relative", display: "block" }}>
        {[2, 1, 0].map((k) => (
          <span key={k} style={{
            position: "absolute", left: "50%", top: 14, width: 62, height: 84, marginLeft: -31 + (t ? 0 : k * 5), marginTop: t ? 0 : k * 5,
            borderRadius: Math.max(3, theme.card.radius / 3), background: theme.cards[k].color, color: theme.cards[k].ink,
            transform: `rotate(${[-1, 6, -7][k] * t}deg)`, boxShadow: theme.card.shadow ? "0 4px 10px rgba(0,0,0,0.18)" : "none",
            border: theme.card.outline ? `1px solid ${theme.card.outline}` : undefined,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {k === 0 && <span className="h" style={{ fontSize: 26 }}>Aa</span>}
          </span>
        ))}
        <span style={{ position: "absolute", left: 8, right: 8, bottom: 8, display: "flex", gap: 4 }}>
          {[...theme.cards.map((c) => c.color)].slice(0, 5).map((c) => (
            <span key={c} style={{ flex: 1, height: 8, borderRadius: 4, background: c, border: "1px solid rgba(0,0,0,0.15)" }} />
          ))}
        </span>
      </span>
      <span style={{ padding: "10px 12px 12px", display: "flex", flexDirection: "column", gap: 4, color: "#1b1b1b" }}>
        <span className="h" style={{ fontSize: 17, lineHeight: 1.1 }}>{theme.name}</span>
        <span style={{ fontSize: 12, lineHeight: 1.35, color: "#5a5040", fontFamily: "var(--font-lato)" }}>{theme.tagline}</span>
      </span>
    </button>
  );
}

function StylePicker({ value, onPick }: { value: string; onPick: (id: string) => void }) {
  return (
    <div role="group" aria-label="Tour style" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
      {THEMES.map((t) => <StyleTile key={t.id} theme={t} selected={t.id === value} onPick={() => onPick(t.id)} />)}
    </div>
  );
}

function TourStyleSection({ tour, onSave }: { tour: Tour; onSave: (t: Tour) => Promise<Tour | null> }) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState(tour.themeId ?? "original");
  const [busy, setBusy] = useState(false);
  const current = getTheme(tour.themeId);
  return (
    <>
      <div className="row" style={{ marginTop: 4 }}>
        <h2 className="h" style={{ fontSize: 20 }}>Tour style</h2>
        <button className="back" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Close" : "Change style"}</button>
      </div>
      {!open ? (
        <div className="panel row" style={{ gap: 12 }}>
          <span style={{ display: "flex", gap: 4 }} aria-hidden="true">
            {current.cards.slice(0, 4).map((c) => <span key={c.color} style={{ width: 16, height: 28, borderRadius: 4, background: c.color, border: "1px solid rgba(0,0,0,0.15)" }} />)}
          </span>
          <span style={{ flex: 1 }}><b>{current.name}</b><span className="sm" style={{ display: "block" }}>{current.tagline}</span></span>
        </div>
      ) : (
        <>
          <StylePicker value={pick} onPick={setPick} />
          <p className="sm" style={{ margin: 0 }}>Applying a style recolours every card to match it. Your words, icons and order stay the same.</p>
          <button className="ob forest" disabled={busy || pick === (tour.themeId ?? "original")} onClick={async () => {
            setBusy(true);
            const theme = getTheme(pick);
            const saved = await onSave({ ...tour, themeId: theme.id, steps: applyTheme(tour.steps, theme) });
            setBusy(false);
            if (saved) setOpen(false);
          }}>{busy ? "APPLYING..." : "APPLY STYLE"}</button>
        </>
      )}
    </>
  );
}
