import Link from "next/link";
import { AppIcon, Wordmark } from "@/components/Logo";
import { DEMO_TOUR_ID } from "@/lib/seed";
import { isDemoMode } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main className="phone">
      <section className="screen" style={{ background: "var(--aqua)", color: "#000", paddingTop: 96, gap: 18 }}>
        <AppIcon size={112} />
        <h1 className="h h1-xl">In-person real estate, revolutionized.</h1>
        <p className="body" style={{ fontSize: 17 }}>
          Vour turns a home showing into a self-guided, card-by-card tour on the visitor&apos;s phone. Agents stay safe and get real feedback.
        </p>
        {isDemoMode() && (
          <div className="demo-note">Demo mode: sample data, nothing is texted, and it resets when the server restarts.</div>
        )}
        <div className="spacer" />
        <Link className="btn" href={isDemoMode() ? "/tours" : `/t/${DEMO_TOUR_ID}`} style={{ background: "#000", color: "var(--cream)", borderColor: "#000" }}>
          Try the visitor tour
        </Link>
        <Link className="btn" href="/agent">Agent dashboard</Link>
        <Wordmark size={34} color="var(--clay)" />
      </section>
    </main>
  );
}
