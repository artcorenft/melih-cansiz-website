"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { IntroSequence } from "@/components/world/IntroSequence";
import { BioScreen } from "@/components/world/BioScreen";
import { WorldCanvas } from "@/components/world/WorldCanvas";
import { WorldLightbox } from "@/components/world/WorldLightbox";
import { CustomCursor } from "@/components/world/CustomCursor";
import { ExperienceChrome } from "@/components/world/ExperienceChrome";
import { WORLD_LAYOUT, mod } from "@/lib/world";
import { softSpring } from "@/lib/motion";
import { useAudio } from "@/lib/audio-context";

type Phase = "intro" | "bio" | "gallery";

export function WorldHome() {
  const searchParams = useSearchParams();
  const screenParam = searchParams.get("screen");
  const { hasEntered, enterSite, markEntered } = useAudio();
  // If the visitor has already entered this session (e.g. returning from
  // /contact or a deck page), skip straight to the gallery — the intro and
  // the Enter/Enter Without Music bio screen are a one-time onboarding
  // step, never replayed on a later mount of this page.
  const [phase, setPhase] = useState<Phase>(hasEntered ? "gallery" : "intro");
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [showBio, setShowBio] = useState(false);

  // The hamburger menu's / corner nav's "Bio"/"Gallery" entries link here
  // via `?screen=` so they work from any page. Both branches force the
  // gallery as the backdrop and, for "bio", always open it as the
  // content-only reopen-modal — never the Enter-choice intro variant,
  // which is reserved exclusively for the very first natural intro->bio
  // sequence (SYSTEM_UPDATE_PROMPT_17.md Section 1). Handled as a
  // render-time state adjustment (React's documented pattern for deriving
  // state from a changed prop) rather than an effect, so it runs exactly
  // once per `screen` param change instead of re-triggering on every later
  // phase transition. `lastScreenParam` starts as `undefined` — a value
  // `searchParams.get()` can never itself return (only string | null) —
  // so a param that's already present on the very first render (arriving
  // fresh from another page) is still treated as a change and processed.
  const [lastScreenParam, setLastScreenParam] = useState<string | null | undefined>(undefined);
  if (screenParam !== lastScreenParam) {
    setLastScreenParam(screenParam);
    if (screenParam === "gallery") {
      setPhase("gallery");
      setShowBio(false); // closing whatever bio view (modal or, once entered, none) triggered this
      markEntered();
    } else if (screenParam === "bio") {
      setPhase("gallery");
      setShowBio(true);
      markEntered();
    }
  }

  function handleEnter(withMusic: boolean) {
    enterSite(withMusic);
    setPhase("gallery");
  }

  const navigateLightbox = useCallback((direction: 1 | -1) => {
    setFocusedIndex((i) => (i === null ? null : mod(i + direction, WORLD_LAYOUT.length)));
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (focusedIndex === null) return;
      if (event.key === "ArrowRight") navigateLightbox(1);
      if (event.key === "ArrowLeft") navigateLightbox(-1);
      if (event.key === "Escape") setFocusedIndex(null);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusedIndex, navigateLightbox]);

  return (
    <div className="world-page relative h-dvh w-dvw overflow-hidden bg-void">
      <CustomCursor />

      <AnimatePresence>
        {phase === "intro" && <IntroSequence onComplete={() => setPhase("bio")} />}
      </AnimatePresence>

      <AnimatePresence>
        {phase === "bio" && <BioScreen variant="intro" onEnter={handleEnter} />}
      </AnimatePresence>

      {phase === "gallery" && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={softSpring}
            className="absolute inset-0"
          >
            <WorldCanvas onFocusItem={setFocusedIndex} />
          </motion.div>
          {/* The reopened bio modal renders its own ExperienceChrome on top
              (see BioScreen) — skip this one while it's open so there
              aren't two hamburger menus mounted simultaneously. */}
          {!showBio && <ExperienceChrome />}
        </>
      )}

      <AnimatePresence>
        {showBio && phase === "gallery" && (
          <BioScreen variant="modal" onClose={() => setShowBio(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {focusedIndex !== null && (
          <WorldLightbox
            sequenceIndex={focusedIndex}
            onNavigate={navigateLightbox}
            onClose={() => setFocusedIndex(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
