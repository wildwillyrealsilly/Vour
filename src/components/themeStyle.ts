import type { CSSProperties } from "react";
import { FONT_VARS, type Theme } from "@/lib/themes";

/** CSS variables that switch fonts and card shape to a tour style. */
export function themeVars(theme: Theme): CSSProperties {
  return {
    "--head-font": FONT_VARS[theme.fonts.heading],
    "--body-font": FONT_VARS[theme.fonts.body],
    "--head-weight": String(theme.fonts.headingWeight),
    "--head-track": `${theme.fonts.tracking}em`,
    "--head-style": theme.fonts.headingItalic ? "italic" : "normal",
    "--head-case": theme.fonts.uppercase ? "uppercase" : "none",
    "--card-radius": `${theme.card.radius}px`,
    fontFamily: `${FONT_VARS[theme.fonts.body]}, system-ui, sans-serif`,
  } as CSSProperties;
}
