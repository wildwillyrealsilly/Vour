// The stacked VO/UR wordmark from the deck.
export function Wordmark({ size = 30, color }: { size?: number; color?: string }) {
  return (
    <div className="logo" style={{ fontSize: size, color }} aria-label="Vour" role="img">
      VO<br />UR
    </div>
  );
}

// The app icon from the deck's title slide: clay tile, cream "house", forest roof stripe.
export function AppIcon({ size = 92 }: { size?: number }) {
  const s = size / 92;
  return (
    <div aria-hidden="true" style={{ width: size, height: size, borderRadius: 18 * s, background: "#D9531E", position: "relative", flexShrink: 0 }}>
      <div style={{ position: "absolute", left: 18 * s, top: 22 * s, width: 56 * s, height: 56 * s, background: "#EFEBDA", borderRadius: `${4 * s}px ${4 * s}px ${8 * s}px ${8 * s}px` }} />
      <div style={{ position: "absolute", left: 14 * s, top: 26 * s, width: 66 * s, height: 9 * s, background: "#2F4A2B", borderRadius: 4 * s, transform: "rotate(-8deg)" }} />
      <div className="logo" style={{ position: "absolute", right: 22 * s, bottom: 20 * s, fontSize: 17 * s, color: "#D9531E" }}>VO<br />UR</div>
    </div>
  );
}
