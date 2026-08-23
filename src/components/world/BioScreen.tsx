"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { motion } from "framer-motion";
import { BIOGRAPHY } from "@/data/biography";
import { WireframeGrid } from "@/components/world/WireframeGrid";
import { MagneticParagraph, MagneticTextField, MagneticWords } from "@/components/world/MagneticText";
import { ExperienceChrome } from "@/components/world/ExperienceChrome";
import { fluidSpring } from "@/lib/motion";

const PARAGRAPH_STAGGER = 0.12;

/** `**text**` marks the identity-defining phrases that render white
 * (metal-100); everything else is the default de-emphasized gray
 * (metal-500) — see biography.ts for the phrase choices. Each chunk is
 * further split into individually-magnetic words by MagneticWords, which
 * keeps the color boundary intact while still reacting per-word. */
function renderWithEmphasis(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((chunk, i) => {
    if (chunk.startsWith("**") && chunk.endsWith("**")) {
      return <MagneticWords key={i} text={chunk.slice(2, -2)} className="text-metal-100" />;
    }
    return <MagneticWords key={i} text={chunk} className="text-metal-500" />;
  });
}

type BioScreenProps =
  | { variant: "intro"; onEnter: (withMusic: boolean) => void; onClose?: undefined }
  | { variant: "modal"; onClose: () => void; onEnter?: undefined };

export function BioScreen(props: BioScreenProps) {
  const [lang, setLang] = useState<"en" | "tr">("en");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={fluidSpring}
      className="fixed inset-0 z-[190] overflow-y-auto bg-void"
    >
      <div className="intro-grid-drift absolute inset-0 opacity-60">
        <WireframeGrid />
      </div>

      {props.variant === "modal" && (
        <>
          {/* Gallery/Bio/Contact share this chrome; the reopened bio modal
              is the one place it overlaps this screen's own TR toggle and
              close button, so those two shift down below it (see below)
              rather than fighting over the same top-right corner. */}
          <ExperienceChrome />
          <button
            type="button"
            onClick={props.onClose}
            aria-label="Close biography"
            className="glass-surface fixed top-20 right-6 z-10 flex h-11 w-11 items-center justify-center"
            style={{ "--glass-radius": "9999px" } as CSSProperties}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="rgba(244,244,242,0.9)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </>
      )}

      <button
        type="button"
        onClick={() => setLang((l) => (l === "en" ? "tr" : "en"))}
        aria-label={lang === "en" ? "Switch to Turkish" : "Switch to English"}
        className="fixed z-10 rounded-full border border-glass-border bg-glass-fill px-3 py-1.5 font-mono text-xs tracking-wider text-metal-300 transition-colors hover:text-metal-100"
        style={{ top: props.variant === "modal" ? 84 : 24, right: props.variant === "modal" ? 84 : 24 }}
      >
        {lang === "en" ? "TR" : "EN"}
      </button>

      <div className="relative flex min-h-full items-center justify-center px-6 py-5">
        <div className="flex flex-col items-center" style={{ width: "min(1000px, 92vw)" }}>
          <MagneticTextField lang={lang}>
            <div className="flex flex-col gap-2.5 text-center">
              {BIOGRAPHY.map((paragraph, i) => (
                <MagneticParagraph
                  key={i}
                  index={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...fluidSpring, delay: i * PARAGRAPH_STAGGER }}
                  className="font-mono uppercase"
                  style={{ fontSize: "clamp(11px, 0.85vw, 13px)", lineHeight: 1.5, letterSpacing: "0.3em" }}
                >
                  {renderWithEmphasis(lang === "en" ? paragraph.en : paragraph.tr)}
                </MagneticParagraph>
              ))}
            </div>
          </MagneticTextField>

          {props.variant === "intro" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...fluidSpring, delay: BIOGRAPHY.length * PARAGRAPH_STAGGER + 0.15 }}
              className="mt-5 flex flex-col items-center gap-2"
            >
              <button
                type="button"
                onClick={() => props.onEnter(true)}
                className="glass-surface relative rounded-full px-8 py-3 font-display text-sm font-medium tracking-wide text-metal-100 transition-transform duration-200 hover:scale-[1.03]"
                style={{ "--glass-radius": "9999px" } as CSSProperties}
              >
                Enter
              </button>
              <button
                type="button"
                onClick={() => props.onEnter(false)}
                className="rounded-full px-5 py-1.5 font-display text-xs font-medium tracking-wide text-metal-500 transition-colors duration-200 hover:text-metal-300"
              >
                Enter Without Music
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
