import Link from "next/link";
import { notFound } from "next/navigation";
import { getStore, isDemoMode } from "@/lib/store";
import { getTheme } from "@/lib/themes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Demo tours | Vour" };

// Demo mode only: lets us open any tour as a visitor without its QR sign.
// On the live app this page doesn't exist, so listings are never exposed.
export default async function DemoToursPage() {
  if (!isDemoMode()) notFound();
  const tours = await getStore().listTours();
  return (
    <main className="phone agent">
      <div className="page" style={{ paddingTop: 28 }}>
        <Link className="back" href="/" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>&lt;- Home page</Link>
        <h1 className="h" style={{ fontSize: 34, lineHeight: 1 }}>Pick a tour</h1>
        <p className="sm" style={{ margin: 0 }}>For testing. Every tour you build in the demo shows up here, until the server restarts.</p>
        {tours.map((t) => {
          const theme = getTheme(t.themeId);
          return (
            <section key={t.id} className="panel" aria-label={t.address} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <span aria-hidden="true" style={{ display: "flex", gap: 3, flexShrink: 0 }}>
                  {theme.cards.slice(0, 3).map((c, i) => (
                    <span key={i} style={{ width: 14, height: 40, borderRadius: 4, background: c.color, border: "1px solid rgba(0,0,0,0.15)" }} />
                  ))}
                </span>
                <div style={{ minWidth: 0 }}>
                  <h2 style={{ fontSize: 16, margin: 0, overflowWrap: "anywhere" }}>{t.address}</h2>
                  <div className="sm">{theme.name} · {t.steps.length} {t.steps.length === 1 ? "card" : "cards"}{t.active ? "" : " · Paused"}</div>
                </div>
              </div>
              <Link className="ob forest" href={`/t/${t.id}?preview=1`}>PREVIEW TOUR</Link>
              {t.active
                ? <Link className="ob ghost" href={`/t/${t.id}`}>FULL VISITOR SIGN-UP</Link>
                : <div className="sm">Open this tour in the agent dashboard to test the full sign-up.</div>}
            </section>
          );
        })}
      </div>
    </main>
  );
}
