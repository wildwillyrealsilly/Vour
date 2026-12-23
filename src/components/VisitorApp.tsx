"use client";

// The visitor's side of Vour: everything a buyer or realtor sees on their phone,
// from the welcome screen at the door to checking out.

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Feedback, Reaction, TourStep } from "@/lib/types";
import { buildRecap, recapText, type ReactionMap } from "@/lib/recap";
import type { PublicTour, PublicVisit } from "@/lib/visits";
import { getTheme, inkFor, type Theme } from "@/lib/themes";
import { Icon } from "./Icon";
import { AppIcon, Wordmark } from "./Logo";
import { themeVars } from "./themeStyle";

type Screen =
  | "welcome" | "info" | "code" | "waiting" | "declined" | "unlock"
  | "step" | "rate" | "feedback" | "questions" | "checkout" | "done" | "ended";

interface Saved {
  visitId: string;
  token: string;
  screen: Screen;
  stepIndex: number;
  feedback: Feedback;
  reactions?: ReactionMap;
  trail?: number[];
  phoneLast4: string;
}

const EMPTY_FEEDBACK: Feedback = {
  homeRating: 0, tourRating: 0, standout: "", sellerQuestions: "", couldBeBetter: "", hasRealtor: null, wantsFollowUp: null,
};

const TOUR_SCREENS: Screen[] = ["step", "rate", "feedback", "questions", "checkout"];
const WRAP_UP: Screen[] = ["rate", "feedback", "questions", "checkout"];
const CHECKS = ["All doors closed and locked", "Lights off", "Front door locked behind me"];

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

function fmtTime(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** With `preview`, nothing is saved or sent: it only shows what the tour looks like. */
export function VisitorApp({ tour, demo, preview = false }: { tour: PublicTour; demo: boolean; preview?: boolean }) {
  const storageKey = `vour:${tour.id}`;
  const [screen, setScreen] = useState<Screen>("welcome");
  const [visitorType, setVisitorType] = useState<"buyer" | "realtor">("buyer");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [visitId, setVisitId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [visit, setVisit] = useState<PublicVisit | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  /** Steps already visited, so Back retraces the visitor's path even after they skip a section. */
  const [trail, setTrail] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<Feedback>(EMPTY_FEEDBACK);
  const [reactions, setReactions] = useState<ReactionMap>({});
  const [checks, setChecks] = useState([false, false, false]);
  const [help, setHelp] = useState<"closed" | "open" | "sending" | "texted" | "notTexted" | "failed">("closed");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const loaded = useRef(false);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const firstName = tour.agentName.split(" ")[0];
  const theme = getTheme(tour.themeId);
  const S = theme.screens;
  const solid = (ink: { bg: string; fg: string }) => ({ background: ink.fg, color: ink.bg, borderColor: ink.fg });

  // ---- Remember progress so a refresh or a locked phone doesn't lose the tour ----
  useEffect(() => {
    if (preview) return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const s = JSON.parse(raw) as Saved;
        setVisitId(s.visitId);
        setToken(s.token);
        setScreen(s.screen);
        setStepIndex(s.stepIndex);
        setFeedback({ ...EMPTY_FEEDBACK, ...s.feedback });
        setReactions(s.reactions ?? {});
        setTrail(s.trail ?? []);
      }
    } catch {}
    loaded.current = true;
  }, [storageKey, preview]);

  useEffect(() => {
    if (!loaded.current) return;
    if (!visitId || !token) {
      if (!visitId) localStorage.removeItem(storageKey);
      return;
    }
    // Kept after check-out too, so the visitor can come back to their recap.
    const s: Saved = { visitId, token, screen, stepIndex, feedback, reactions, trail, phoneLast4: visit?.phoneLast4 ?? "" };
    localStorage.setItem(storageKey, JSON.stringify(s));
  }, [storageKey, visitId, token, screen, stepIndex, feedback, reactions, trail, visit]);

  const go = (s: Screen) => {
    setError(null);
    setScreen(s);
    window.scrollTo(0, 0);
  };

  const call = useCallback(
    async (path: string, body?: unknown, signal?: AbortSignal) => {
      if (preview) return {};
      const res = await fetch(path, {
        method: "POST",
        signal,
        headers: { "Content-Type": "application/json", ...(token ? { "x-visit-token": token } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (data.visit) setVisit(data.visit);
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      return data;
    },
    [token, preview],
  );

  const routeByStatus = useCallback((v: PublicVisit, current: Screen) => {
    if (v.status === "declined") return setScreen("declined");
    if (v.status === "ended" || v.status === "expired") return setScreen(current === "done" ? "done" : "ended");
    if (v.status === "checked_out") return setScreen("done");
    if (v.status === "approved" && (current === "waiting" || current === "code")) return setScreen("unlock");
  }, []);

  // ---- Keep in sync with the server: approval while waiting, agent ending the tour, window expiry ----
  useEffect(() => {
    if (!visitId || !token) return;
    const live = screen === "waiting" || screen === "unlock" || TOUR_SCREENS.includes(screen);
    if (!live) return;
    let stop = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/visits/${visitId}`, { headers: { "x-visit-token": token }, cache: "no-store" });
        if (res.status === 404) {
          if (!stop) { localStorage.removeItem(storageKey); setVisitId(null); setScreen("welcome"); }
          return;
        }
        const data = await res.json();
        if (!stop && data.visit) {
          setVisit(data.visit);
          routeByStatus(data.visit, screen);
        }
      } catch {}
    };
    tick();
    const id = setInterval(tick, screen === "waiting" ? 3000 : 10000);
    return () => { stop = true; clearInterval(id); };
  }, [visitId, token, screen, storageKey, routeByStatus]);

  // ---- Actions ----
  function identify(type: "buyer" | "realtor") {
    setVisitorType(type);
    if (!preview) return go("info");
    setStepIndex(0);
    setTrail([]);
    go(tour.steps.length ? "step" : "rate");
  }

  async function submitInfo(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/tours/${tour.id}/visits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, visitorType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setVisitId(data.visitId);
      setToken(data.token);
      setVisit(data.visit);
      setDemoCode(data.demoCode ?? null);
      const st = data.visit.status;
      go(st === "verifying" ? "code" : st === "approved" ? "unlock" : "waiting");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const data = await call(`/api/visits/${visitId}/verify`, { code });
      go(data.visit.status === "approved" ? "unlock" : "waiting");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError(null);
    try {
      const data = await call(`/api/visits/${visitId}/resend`);
      setDemoCode(data.demoCode ?? null);
      setError("We sent a new code.");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function startTour() {
    setBusy(true);
    try {
      await call(`/api/visits/${visitId}/start`);
      setStepIndex(0);
      setTrail([]);
      go(tour.steps.length ? "step" : "rate");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // Each of these saves the whole visit, so send them one at a time or a quick
  // tap on "Next" could overwrite the reaction just before it. Not critical if one fails.
  function sendInOrder(path: string, body: unknown) {
    queue.current = queue.current.then(() => call(path, body)).then(() => {}, () => {});
  }

  function react(cardId: string, reaction: Reaction) {
    const next = { ...reactions };
    if (next[cardId] === reaction) delete next[cardId];
    else next[cardId] = reaction;
    setReactions(next);
    sendInOrder(`/api/visits/${visitId}/react`, { reactions: next });
  }

  function moveTo(index: number) {
    setTrail([...trail, stepIndex]);
    showStep(index);
  }

  function showStep(index: number) {
    setStepIndex(index);
    // Let the agent's live view know where the visitor is.
    sendInOrder(`/api/visits/${visitId}/step`, { index });
    go(index >= tour.steps.length ? "rate" : "step");
  }

  function goBack() {
    const i = WRAP_UP.indexOf(screen);
    if (i > 0) return go(WRAP_UP[i - 1]);
    setTrail(trail.slice(0, -1));
    showStep(trail.at(-1) ?? Math.max(0, stepIndex - 1));
  }

  function skipSection() {
    const next = tour.steps.findIndex((s, i) => i > stepIndex && s.type === "move");
    moveTo(next === -1 ? tour.steps.length : next);
  }

  async function askForHelp() {
    setHelp("sending");
    try {
      await Promise.race([queue.current, wait(1000)]);
      const data = await call(`/api/visits/${visitId}/help`, undefined, AbortSignal.timeout(15000));
      setHelp(data.texted ? "texted" : "notTexted");
    } catch {
      setHelp("failed");
    }
  }

  async function finish() {
    setBusy(true);
    setError(null);
    try {
      await Promise.race([queue.current, wait(3000)]);
      await call(`/api/visits/${visitId}/checkout`, { feedback, reactions });
      go("done");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    localStorage.removeItem(storageKey);
    setVisitId(null);
    setToken(null);
    setVisit(null);
    setForm({ name: "", email: "", phone: "" });
    setCode("");
    setFeedback(EMPTY_FEEDBACK);
    setReactions({});
    setTrail([]);
    setChecks([false, false, false]);
    setStepIndex(0);
    go("welcome");
  }

  const inTour = TOUR_SCREENS.includes(screen) && help === "closed";
  const recap = buildRecap(tour.steps, reactions);
  // One progress bar for the whole tour: every step, then the wrap-up screens.
  const wrapIndex = WRAP_UP.indexOf(screen);
  const step = tour.steps[stepIndex];
  const progress = screen === "step" && step ? { at: stepIndex + 1, color: inkFor(step.bg) }
    : wrapIndex >= 0 ? { at: tour.steps.length + wrapIndex + 1, color: (S.wrap[wrapIndex] ?? S.ground).fg }
    : null;
  const backButton = <button type="button" className="btn" style={{ border: 0, minHeight: 44 }} onClick={goBack} disabled={busy}>Back</button>;
  const errBox = error ? <div className="err" role="alert">{error}</div> : null;

  return (
    <main className="phone" style={themeVars(theme)}>
      {preview && (
        <div className="tourbar">
          <Link className="pill-help" href="/tours" style={{ textDecoration: "none", display: "flex", alignItems: "center" }}>&lt;- All tours</Link>
          <div className="pill-dark">Preview</div>
        </div>
      )}
      {inTour && !preview && (
        <div className="tourbar">
          <div className="pill-dark">{visit?.windowEndsAt ? `Tour window ends ${fmtTime(visit.windowEndsAt)}` : tour.address}</div>
          <button className="pill-help" onClick={() => setHelp("open")}>Need help?</button>
        </div>
      )}

      {progress && <Progress {...progress} total={tour.steps.length + WRAP_UP.length} />}

      {screen === "welcome" && (
        <section className="screen" style={{ background: S.ground.bg, color: S.ground.fg, paddingTop: 96 }}>
          <div className="h" style={{ fontSize: 22, fontWeight: 700 }}>Welcome to</div>
          <h1 className="h h1-xl">{tour.address}</h1>
          {!tour.active && !preview ? (
            <p className="body">Self-guided tours of this home are paused right now. Please contact {tour.agentName}.</p>
          ) : (
            <>
              <div className="h" style={{ fontSize: 20, color: S.ground.accent, marginTop: 18 }}>Identify yourself, Earthling</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 4 }}>
                <button className="btn" onClick={() => identify("buyer")}>I&apos;m a potential buyer</button>
                <button className="btn" onClick={() => identify("realtor")}>I&apos;m a realtor</button>
              </div>
            </>
          )}
          <p className="small" style={{ opacity: 0.8, margin: 0 }}>
            Self-guided tour hosted by {tour.agentName}{tour.brokerage ? `, ${tour.brokerage}` : ""}. {firstName} isn&apos;t on site today; they&apos;ll be notified when you arrive.
          </p>
          <div className="spacer" />
          <div style={{ alignSelf: "center" }}><AppIcon /></div>
        </section>
      )}

      {screen === "info" && (
        <form className="screen" onSubmit={submitInfo} style={{ background: S.form.bg, color: S.form.fg, paddingTop: 72 }}>
          <h1 className="h" style={{ fontSize: 52, lineHeight: 0.95 }}>One last thing...</h1>
          <p className="small" style={{ fontSize: 14, margin: 0 }}>
            Since this is an unattended tour, we verify every visitor before the door code is sent.
          </p>
          <label className="lbl" htmlFor="name">Full name</label>
          <input id="name" className="fld" autoComplete="name" required placeholder="Full name" style={{ marginTop: -8 }}
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <label className="lbl" htmlFor="email">Email address</label>
          <input id="email" className="fld" type="email" autoComplete="email" required placeholder="Email address" style={{ marginTop: -8 }}
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <label className="lbl" htmlFor="phone">Mobile number</label>
          <input id="phone" className="fld" type="tel" autoComplete="tel" required placeholder="(801) 555-0134" style={{ marginTop: -8 }}
            value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          {errBox}
          <button className="btn" type="submit" disabled={busy}
            style={{ ...solid(S.form), marginTop: 6 }}>
            {busy ? "Sending..." : tour.requirePhoneVerification ? "Text me a code" : "Request entry"}
          </button>
          <p style={{ font: "italic 700 14px var(--font-lato)", lineHeight: 1.35, margin: 0 }}>
            Don&apos;t worry, Vour won&apos;t share your information without your permission.
          </p>
          <button type="button" className="btn" style={{ border: 0, minHeight: 44 }} onClick={() => go("welcome")}>Back</button>
          <div className="spacer" />
          <Wordmark size={30} />
        </form>
      )}

      {screen === "code" && (
        <form className="screen" onSubmit={submitCode} style={{ background: S.form.bg, color: S.form.fg, paddingTop: 72, gap: 16 }}>
          <h1 className="h h1">Check your texts</h1>
          <p className="body">We sent a 6-digit code to the number ending in {visit?.phoneLast4}.</p>
          {demo && demoCode && (
            <div className="demo-note">Demo mode (no texting set up yet). Your code is <b>{demoCode}</b></div>
          )}
          <label className="lbl" htmlFor="code">Verification code</label>
          <input id="code" className="fld" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required
            placeholder="0 0 0 0 0 0" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            style={{ marginTop: -10, fontSize: 22, letterSpacing: "0.3em", textAlign: "center" }} />
          {tour.requirePhotoId && (
            <div className="demo-note" style={{ borderRadius: 22 }}>
              <b>Photo ID check</b> is coming in a later version. {firstName} may ask to see your ID.
            </div>
          )}
          {errBox}
          <button className="btn" type="submit" disabled={busy || code.length !== 6}
            style={solid(S.form)}>
            {busy ? "Checking..." : "Verify and request entry"}
          </button>
          <button type="button" className="btn" style={{ border: 0, minHeight: 44 }} onClick={resend}>Send me a new code</button>
          <div className="spacer" />
          <Wordmark size={30} />
        </form>
      )}

      {screen === "waiting" && (
        <section className="screen" style={{ background: S.ground.bg, color: S.ground.fg, paddingTop: 96, gap: 18 }}>
          <h1 className="h h1">Hang tight.</h1>
          <p className="body" style={{ fontSize: 16 }}>Your request is with {firstName}. You&apos;re verified, so approval is usually quick.</p>
          <ul style={{ listStyle: "none", padding: 0, margin: "8px 0 0", display: "flex", flexDirection: "column", gap: 10 }}>
            {[["Phone verified", true], [`${firstName} notified`, true], ["Waiting for approval", false]].map(([label, done]) => (
              <li key={String(label)} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span aria-hidden="true" style={{ width: 22, height: 22, borderRadius: "50%", background: done ? S.ground.accent : "transparent", border: done ? 0 : "2px solid currentColor" }} />
                <span>{label}</span>
              </li>
            ))}
          </ul>
          <p className="small" style={{ opacity: 0.8 }}>Keep this page open. It updates by itself.</p>
          <div className="spacer" />
          <Wordmark size={30} color={S.ground.accent} />
        </section>
      )}

      {screen === "declined" && (
        <section className="screen" style={{ background: S.ground.bg, color: S.ground.fg, paddingTop: 96 }}>
          <h1 className="h h1">Not right now.</h1>
          <p className="body" style={{ fontSize: 16 }}>{firstName} couldn&apos;t approve a self-guided tour at the moment. They have your details and may reach out to set up a time.</p>
          <div className="spacer" />
          <button className="btn" onClick={restart}>Back to start</button>
        </section>
      )}

      {screen === "unlock" && (
        <section className="screen" style={{ background: S.unlock.bg, color: S.unlock.fg, paddingTop: 80, gap: 16 }}>
          <h1 className="h" style={{ fontSize: 52, lineHeight: 0.95 }}>You&apos;re in.</h1>
          <p className="body" style={{ fontSize: 16 }}>{firstName} approved your visit. Use this code on the front-door keypad.</p>
          <div style={{ background: S.ground.fg, color: S.ground.bg, borderRadius: Math.min(24, theme.card.radius + 4), padding: 22, textAlign: "center" }}>
            <div className="lbl" style={{ opacity: 0.8 }}>DOOR CODE</div>
            <div className="h" style={{ fontSize: 60, letterSpacing: "0.12em" }}>{visit?.doorCode ?? "----"}</div>
            <div style={{ fontSize: 13 }}>Your tour window ends at {fmtTime(visit?.windowEndsAt ?? null)}</div>
          </div>
          <p className="body" style={{ fontSize: 14 }}>
            Please stay on the tour path, keep doors closed for pets, and check out before you leave. {firstName} sees when you start and finish.
          </p>
          {errBox}
          <div className="spacer" />
          <button className="btn" onClick={startTour} disabled={busy} style={{ background: S.ground.bg, color: S.ground.fg, borderColor: S.ground.bg }}>
            I&apos;m inside. Start the tour
          </button>
        </section>
      )}

      {screen === "step" && tour.steps[stepIndex] && (
        <StepScreen theme={theme} steps={tour.steps} index={stepIndex} reactions={reactions} onReact={react}
          onBack={stepIndex > 0 ? goBack : undefined}
          onNext={() => moveTo(stepIndex + 1)} onSkip={skipSection} />
      )}

      {screen === "rate" && (
        <section className="screen" style={{ background: S.wrap[0].bg, color: S.wrap[0].fg, gap: 18 }}>
          <h1 className="h h1">Tell Vour about your experience</h1>
          <Stars label="How would you rate this home?" value={feedback.homeRating} onChange={(n) => setFeedback({ ...feedback, homeRating: n })} />
          <Stars label="How would you rate this tour?" value={feedback.tourRating} onChange={(n) => setFeedback({ ...feedback, tourRating: n })} />
          <div className="spacer" />
          <button className="btn" onClick={() => go("feedback")} style={solid(S.wrap[0])}>Next</button>
          {tour.steps.length > 0 && backButton}
        </section>
      )}

      {screen === "feedback" && (
        <section className="screen" style={{ background: S.wrap[1].bg, color: S.wrap[1].fg, gap: 10 }}>
          <h1 className="h" style={{ fontSize: 40, lineHeight: 0.95, marginBottom: 8 }}>A few quick thoughts</h1>
          <label className="lbl" htmlFor="f1">What about this home stood out the most?</label>
          <textarea id="f1" className="ta" rows={3} value={feedback.standout} onChange={(e) => setFeedback({ ...feedback, standout: e.target.value })} />
          <label className="lbl" htmlFor="f2">What questions would you ask the seller?</label>
          {recap.questions.length > 0 && (
            <p className="small" style={{ margin: 0 }}>You marked a question on: {recap.questions.map((c) => c.title).join(", ")}</p>
          )}
          <textarea id="f2" className="ta" rows={3} value={feedback.sellerQuestions} onChange={(e) => setFeedback({ ...feedback, sellerQuestions: e.target.value })} />
          <label className="lbl" htmlFor="f3">What would have made today better?</label>
          <textarea id="f3" className="ta" rows={2} value={feedback.couldBeBetter} onChange={(e) => setFeedback({ ...feedback, couldBeBetter: e.target.value })} />
          <div className="spacer" />
          <button className="btn" onClick={() => go("questions")} style={solid(S.wrap[1])}>Next</button>
          {backButton}
        </section>
      )}

      {screen === "questions" && (
        <section className="screen" style={{ background: S.wrap[2].bg, color: S.wrap[2].fg, paddingTop: 96, gap: 12 }}>
          {visitorType === "buyer" && (
            <YesNo question="Do you currently have a realtor?" ink={S.wrap[2]} value={feedback.hasRealtor} onChange={(v) => setFeedback({ ...feedback, hasRealtor: v })} />
          )}
          <YesNo question={visitorType === "buyer" ? `Want ${firstName} to follow up about this home?` : `Want ${firstName} to follow up with you about your client?`}
            ink={S.wrap[2]} value={feedback.wantsFollowUp} onChange={(v) => setFeedback({ ...feedback, wantsFollowUp: v })} />
          <div className="spacer" />
          <button className="btn" onClick={() => go("checkout")} style={solid(S.wrap[2])}>Next: check out</button>
          {backButton}
        </section>
      )}

      {screen === "checkout" && (
        <section className="screen" style={{ background: S.ground.bg, color: S.ground.fg }}>
          <h1 className="h h1">Before you go</h1>
          <p className="body">Help keep the home safe for the sellers. Tap each one.</p>
          {CHECKS.map((label, i) => (
            <button key={label} className="check" aria-pressed={checks[i]}
              onClick={() => setChecks(checks.map((c, j) => (j === i ? !c : c)))}
              style={{ background: checks[i] ? S.ground.fg : "transparent", color: checks[i] ? S.ground.bg : S.ground.fg, borderColor: S.ground.fg }}>
              <span className="dot" aria-hidden="true">{checks[i] ? "✓" : ""}</span>{label}
            </button>
          ))}
          {errBox}
          <div className="spacer" />
          <button className="btn" onClick={finish} disabled={!checks.every(Boolean) || busy}
            style={{ background: S.ground.accent, color: inkFor(S.ground.accent), borderColor: "transparent" }}>
            {checks.every(Boolean) ? "I've locked up. Check me out" : "Tap all three to check out"}
          </button>
          {backButton}
        </section>
      )}

      {screen === "done" && (
        <section className="screen" style={{ background: S.finale.bg, color: S.finale.fg, paddingTop: 110, gap: 18 }}>
          <h1 className="h" style={{ fontSize: 52, lineHeight: 0.95 }}>Thanks for touring!</h1>
          <p className="body" style={{ fontSize: 16 }}>{firstName} knows you&apos;ve checked out, and has your ratings and notes. Your tour access is now closed.</p>
          <RecapView address={tour.address} recap={recap} homeRating={feedback.homeRating} />
          <div className="spacer" />
          <button className="btn" onClick={restart}>Start a new tour</button>
          <Wordmark size={34} color={S.finale.accent} />
        </section>
      )}

      {screen === "ended" && (
        <section className="screen" style={{ background: S.ground.bg, color: S.ground.fg, paddingTop: 96 }}>
          <h1 className="h h1">This tour has ended.</h1>
          <p className="body" style={{ fontSize: 16 }}>
            Your tour window is over. If you&apos;re still inside, please make sure the doors are closed and locked on your way out.
          </p>
          <div className="spacer" />
          <button className="btn" onClick={restart}>Back to start</button>
        </section>
      )}

      {help !== "closed" && (
        <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="help-title">
          <div className="sheet">
            <h2 id="help-title" className="h" style={{ fontSize: 28 }}>Need help?</h2>
            <p className="body" role="status" style={{ fontSize: 15 }}>
              {help === "texted" ? <>We&apos;ve texted {firstName} your number.</>
                : help === "notTexted" ? <>Your request is on {firstName}&apos;s dashboard, but <b>we couldn&apos;t text them</b>, so they may not see it right away.</>
                : help === "failed" ? <><b>Your request may not have gone through.</b> Check your signal and try again{visit?.agentPhone ? ", or call" : ""}.</>
                : <>{firstName} can see you&apos;re on a tour. Pick what fits.</>}
            </p>
            {help !== "texted" && help !== "notTexted" && (
              <button className="btn" onClick={askForHelp} disabled={help === "sending"} style={{ background: "var(--forest)", color: "#fff", borderColor: "var(--forest)" }}>
                {help === "sending" ? "Sending..." : help === "failed" ? "Try again" : `Ask ${firstName} to contact me`}
              </button>
            )}
            {visit?.agentPhone && <a className="btn" href={`tel:${visit.agentPhone}`}>Call {firstName}</a>}
            <a className="btn" href="tel:911" style={{ background: "#C93512", color: "#fff", borderColor: "#C93512" }}>Call 911</a>
            <button className="btn" onClick={() => setHelp("closed")}>Back to tour</button>
          </div>
        </div>
      )}
    </main>
  );
}

// ---------- Tour steps (the "Wrapped" cards) ----------

function nextLabel(steps: TourStep[], index: number): string {
  const cur = steps[index];
  const nxt = steps[index + 1];
  if (!nxt) return "Next: Wrap up";
  if (nxt.type === "card") {
    return cur.type === "card" && cur.point === nxt.point ? "Next card" : `Next up: ${nxt.point}`;
  }
  if (nxt.type === "move") {
    const where = nxt.destination || nxt.title.replace(/^head\s+(to\s+(the\s+)?)?/i, "");
    return `Next up: ${where.replace(/^\w/, (c) => c.toUpperCase())}`;
  }
  return "Next";
}

const REACTION_BUTTONS: [Reaction, string][] = [["love", "♥ Love it"], ["pass", "Not for me"], ["question", "? Question"]];

function StepScreen({ theme, steps, index, reactions, onReact, onBack, onNext, onSkip }: {
  theme: Theme; steps: TourStep[]; index: number; reactions: ReactionMap;
  onReact: (cardId: string, r: Reaction) => void; onBack?: () => void; onNext: () => void; onSkip: () => void;
}) {
  const step = steps[index];
  const ink = inkFor(step.bg);
  const shadow = ink === "#FFFFFF" ? "0 1px 2px rgba(0,0,0,0.25)" : "none";

  const nav = (
    <div className="stepnav" style={{ textShadow: step.type === "prompt" ? shadow : undefined }}>
      {onBack ? <button className="linkbtn" onClick={onBack}>&lt;- Back</button> : <span />}
      {step.type !== "move" && (
        <button className="linkbtn" onClick={onNext} style={{ textAlign: "right" }}>{nextLabel(steps, index)} -&gt;</button>
      )}
    </div>
  );

  if (step.type === "move") {
    return (
      <section className="screen" style={{ background: step.bg, color: ink, paddingTop: 120, alignItems: "center", gap: 18, paddingLeft: 40, paddingRight: 40 }}>
        <h1 className="h" style={{ fontSize: 40, textAlign: "center" }}>{step.title}</h1>
        <Icon name={step.icon} size={140} color={ink} />
        <div className="h" style={{ fontSize: 18, fontWeight: 700 }}>{step.question}</div>
        <button className="btn" onClick={onNext}>Yes</button>
        <button className="btn" onClick={onSkip}>No, I&apos;ll skip this part</button>
        <div className="spacer" />
        {nav}
      </section>
    );
  }

  if (step.type === "prompt") {
    return (
      <section className="screen" style={{ background: step.bg, color: ink, paddingTop: 96, gap: 30 }}>
        <h1 className="h" style={{ fontSize: 46, lineHeight: 0.98, textShadow: shadow }}>{step.title}</h1>
        {step.subtitle && (
          <div className="h" style={{ fontSize: 40, lineHeight: 1, textAlign: "right", textShadow: shadow }}>{step.subtitle}</div>
        )}
        <div className="spacer" />
        {nav}
      </section>
    );
  }

  // A card: show it on top of the next two cards' colours, like a dealt stack.
  const roomCards = steps.filter((s) => s.type === "card" && s.point === step.point);
  const n = roomCards.indexOf(step) + 1;
  const others = steps.filter((s, i) => s.type === "card" && i !== index) as Extract<TourStep, { type: "card" }>[];
  const back1 = others[(index) % Math.max(1, others.length)]?.color ?? "#5BD66B";
  const back2 = others[(index + 1) % Math.max(1, others.length)]?.color ?? "#EE9A4A";
  const t = theme.card.tilt;
  const tilts = [-1, 3, -2, 6, -5].map((d) => `${d * t}deg`);
  const face = { boxShadow: theme.card.shadow ? undefined : "none", border: theme.card.outline ? `1.5px solid ${theme.card.outline}` : undefined };

  return (
    <section className="screen" style={{ background: step.bg, color: ink, alignItems: "center", gap: 18, paddingLeft: 24, paddingRight: 24 }}>
      <h1 className="h" style={{ fontSize: 38, color: ink }}>{step.point}</h1>
      <div className="stack">
        <div style={{ background: back1, transform: `rotate(${-5 * t}deg)${t ? "" : " translate(10px, 10px)"}`, ...face }} />
        <div style={{ background: back2, transform: `rotate(${4 * t}deg)${t ? "" : " translate(5px, 5px)"}`, ...face }} />
        <div key={step.id} className="card-face" style={{ background: step.color, color: step.ink, transform: `rotate(${tilts[index % tilts.length]})`, ...face }}>
          <Icon name={step.icon} />
          <h2 className="h" style={{ fontSize: 30, lineHeight: 1 }}>{step.title}</h2>
          <p style={{ fontSize: 15, lineHeight: 1.4, margin: 0 }}>{step.body}</p>
          <div className="spacer" />
          <Wordmark size={20} />
        </div>
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, color: ink }}>Card {n} of {roomCards.length}</div>
      <div role="group" aria-label={`What do you think of ${step.title}?`} style={{ display: "flex", gap: 8, width: "100%" }}>
        {REACTION_BUTTONS.map(([kind, label]) => {
          const on = reactions[step.id] === kind;
          return (
            <button key={kind} className="btn react" aria-pressed={on} onClick={() => onReact(step.id, kind)}
              style={{ background: on ? ink : "transparent", color: on ? step.bg : ink, borderColor: ink }}>
              {label}
            </button>
          );
        })}
      </div>
      <div className="spacer" />
      {nav}
    </section>
  );
}

// ---------- "Your tour, wrapped" ----------

function RecapView({ address, recap, homeRating }: { address: string; recap: ReturnType<typeof buildRecap>; homeRating: number }) {
  const [note, setNote] = useState("");
  const { loved, questions, topRoom, total } = recap;
  if (!loved.length && !questions.length && !homeRating) return null;

  async function share() {
    const text = recapText(address, recap, homeRating);
    setNote("");
    try {
      if (navigator.share) return await navigator.share({ title: `My tour of ${address}`, text });
      await navigator.clipboard.writeText(text);
      setNote("Copied. Paste it anywhere to save it.");
    } catch (err) {
      // Closing the share menu isn't an error.
      if ((err as Error).name !== "AbortError") setNote("Couldn't share from this browser. Try a screenshot instead.");
    }
  }

  return (
    <section aria-labelledby="recap-title" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <h2 id="recap-title" className="h" style={{ fontSize: 30, lineHeight: 1 }}>Your tour, wrapped</h2>
      <p className="body" style={{ fontSize: 16 }}>
        {address}
        {homeRating > 0 && <><br />You gave this home <b>{homeRating} out of 5</b>.</>}
        {loved.length > 0 && <><br />You loved <b>{loved.length} of {total}</b> features.</>}
        {topRoom && <><br />Your favorite spot: <b>{topRoom}</b>.</>}
      </p>
      {loved.length > 0 && (
        <ul className="recap-grid">
          {loved.map((c) => (
            <li key={c.id} style={{ background: c.color, color: c.ink }}>
              <Icon name={c.icon} size={44} color={c.ink} />
              <b className="h" style={{ fontSize: 17, lineHeight: 1.05 }}>{c.title}</b>
              <span style={{ fontSize: 13 }}>{c.point}</span>
            </li>
          ))}
        </ul>
      )}
      {questions.length > 0 && (
        <p className="body"><b>You had questions about:</b> {questions.map((c) => c.title).join(", ")}</p>
      )}
      <button className="btn" onClick={share}>Share or save my recap</button>
      <p className="small" role="status" style={{ margin: 0 }}>{note}</p>
    </section>
  );
}

// ---------- Small pieces ----------

function Progress({ at, total, color }: { at: number; total: number; color: string }) {
  return (
    <div className="progress" style={{ color }}>
      <div className="track" role="progressbar" aria-label="Tour progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={at}>
        <div style={{ width: `${(at / total) * 100}%` }} />
      </div>
    </div>
  );
}

function Stars({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <fieldset style={{ border: 0, padding: 0, margin: "10px 0 0" }}>
      <legend className="h" style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{label}</legend>
      <div style={{ display: "flex", gap: 8 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} onClick={() => onChange(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={value === n}
            style={{ background: "none", border: 0, padding: 0, cursor: "pointer", width: 48, height: 48 }}>
            <svg width="46" height="46" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill={value >= n ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function YesNo({ question, ink, value, onChange }: { question: string; ink: { bg: string; fg: string }; value: boolean | null; onChange: (v: boolean) => void }) {
  const style = (on: boolean) => ({ background: on ? ink.fg : "transparent", color: on ? ink.bg : ink.fg });
  return (
    <fieldset style={{ border: 0, padding: 0, margin: "0 0 20px" }}>
      <legend className="h" style={{ fontSize: 30, lineHeight: 1, marginBottom: 12 }}>{question}</legend>
      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn" aria-pressed={value === true} onClick={() => onChange(true)} style={style(value === true)}>Yes</button>
        <button className="btn" aria-pressed={value === false} onClick={() => onChange(false)} style={style(value === false)}>No</button>
      </div>
    </fieldset>
  );
}
