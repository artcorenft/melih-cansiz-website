import localFont from "next/font/local";
import { Inter, JetBrains_Mono } from "next/font/google";

// Clash Display — futuristic/geometric display face used for all headings.
// Variable weight axis 200–700 covers the range used across the site.
export const clashDisplay = localFont({
  src: "../fonts/clash-display/ClashDisplay-Variable.woff2",
  variable: "--font-display",
  weight: "200 700",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono",
  display: "swap",
});
