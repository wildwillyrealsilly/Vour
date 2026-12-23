"use client";

import Link from "next/link";
import { useState } from "react";
import { Wordmark } from "./Logo";

export function LoginForm({ demoHint }: { demoHint: string | null }) {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/agent/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    if (res.ok) {
      window.location.href = "/agent";
      return;
    }
    const data = await res.json().catch(() => ({}));
    setError(data.error || "Couldn't log in.");
    setBusy(false);
  }

  return (
    <main className="phone agent">
      <form className="page" onSubmit={submit} style={{ paddingTop: 72, gap: 16 }}>
        <Wordmark size={40} color="var(--clay)" />
        <h1 className="h" style={{ fontSize: 34, lineHeight: 1, textAlign: "center", fontStyle: "italic", margin: "20px 0" }}>
          Tour manager
        </h1>
        <label htmlFor="pc" style={{ fontWeight: 700, fontSize: 14 }}>Passcode</label>
        <input id="pc" className="afld" type="password" autoComplete="current-password" value={passcode}
          onChange={(e) => setPasscode(e.target.value)} required />
        {demoHint && <p className="sm" style={{ margin: 0 }}>Demo mode passcode: <b>{demoHint}</b></p>}
        {error && <p role="alert" style={{ color: "#9b1c00", fontWeight: 700, margin: 0 }}>{error}</p>}
        <button className="ob" type="submit" disabled={busy}>{busy ? "CHECKING..." : "LOG IN"}</button>
        <Link className="ob ghost" href="/">BACK TO HOME PAGE</Link>
      </form>
    </main>
  );
}
