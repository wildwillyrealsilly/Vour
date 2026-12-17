import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Serif_Display, Lato } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-bricolage" });
const dmserif = DM_Serif_Display({ subsets: ["latin"], weight: "400", variable: "--font-dmserif" });
const lato = Lato({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-lato" });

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
    <html lang="en" className={`${bricolage.variable} ${dmserif.variable} ${lato.variable}`}>
      <body>{children}</body>
    </html>
  );
}
