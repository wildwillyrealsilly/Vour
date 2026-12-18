import { describe, expect, it } from "vitest";
import { demoTour } from "@/lib/seed";
import { applyTheme, getTheme, inkFor, THEMES } from "@/lib/themes";

function lum(hex: string) {
  const v = parseInt(hex.slice(1), 16);
  const f = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f((v >> 16) & 255) + 0.7152 * f((v >> 8) & 255) + 0.0722 * f(v & 255);
}
function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

describe("tour styles", () => {
  for (const t of THEMES) {
    it(`${t.name} keeps text readable`, () => {
      const pairs: [string, string, string][] = [
        ...t.cards.map((c, i) => [`card ${i}`, c.color, c.ink] as [string, string, string]),
        ["ground", t.screens.ground.bg, t.screens.ground.fg],
        ["form", t.screens.form.bg, t.screens.form.fg],
        ["unlock", t.screens.unlock.bg, t.screens.unlock.fg],
        ...t.screens.wrap.map((w, i) => [`wrap ${i}`, w.bg, w.fg] as [string, string, string]),
        ["finale", t.screens.finale.bg, t.screens.finale.fg],
        ...[...t.rooms, ...t.moves, t.prompt].map((bg) => [`bg ${bg}`, bg, inkFor(bg)] as [string, string, string]),
      ];
      for (const [name, bg, fg] of pairs) {
        expect(contrast(bg, fg), `${t.id} ${name} ${bg}/${fg}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  it("recolours a tour without touching its words", () => {
    const steps = demoTour().steps;
    const themed = applyTheme(steps, getTheme("japandi"));
    expect(themed.map((s) => s.title)).toEqual(steps.map((s) => s.title));
    expect(themed[0].type === "card" && themed[0].bg).toBe("#EDE6DA");
    expect(themed[2].type === "card" && themed[2].bg).toBe("#E3DCCF"); // second room
  });

  it("falls back to the original style", () => {
    expect(getTheme("nope").id).toBe("original");
  });
});
