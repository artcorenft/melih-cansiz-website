import type { Metadata } from "next";
import { clashDisplay, inter, jetbrainsMono } from "@/lib/fonts";
import { AudioProvider } from "@/lib/audio-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "Farabi / OKKHIO",
  description: "Portfolio of Farabi and OKKHIO.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${clashDisplay.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full text-metal-100">
        <div className="site-background" aria-hidden="true" />
        <AudioProvider>{children}</AudioProvider>
      </body>
    </html>
  );
}
