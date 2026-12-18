import Link from "next/link";

export default function NotFound() {
  return (
    <main className="phone">
      <section className="screen" style={{ background: "#000", color: "var(--cream)", paddingTop: 96 }}>
        <h1 className="h h1">We couldn&apos;t find that tour.</h1>
        <p className="body">Check the link or scan the sign at the door again.</p>
        <div className="spacer" />
        <Link className="btn" href="/">Go to Vour</Link>
      </section>
    </main>
  );
}
