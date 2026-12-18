import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque, Cormorant_Garamond, DM_Sans, DM_Serif_Display, Fraunces, Inter, Josefin_Sans, Lato, Playfair_Display,
} from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-bricolage" });
const dmserif = DM_Serif_Display({ subsets: ["latin"], weight: "400", variable: "--font-dmserif" });
const lato = Lato({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-lato" });
// Fonts for the tour styles (themes.ts). Only downloaded by a browser when a style uses them.
const fraunces = Fraunces({ subsets: ["latin"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--font-fraunces", preload: false });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["600"], variable: "--font-cormorant", preload: false });
const josefin = Josefin_Sans({ subsets: ["latin"], weight: ["700"], variable: "--font-josefin", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["700"], style: ["normal", "italic"], variable: "--font-playfair", preload: false });
const dmsans = DM_Sans({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-dmsans", preload: false });
const inter = Inter({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-inter", preload: false });
const fontVars = [bricolage, dmserif, lato, fraunces, cormorant, josefin, playfair, dmsans, inter].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: "Vour | Interactive property tours",
  description: "Self-guided home tours on your phone.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
