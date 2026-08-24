"use client";

import type { CSSProperties } from "react";
import { HamburgerMenu } from "@/components/HamburgerMenu";
import { CornerNav } from "@/components/world/CornerNav";
import { useAudio } from "@/lib/audio-context";

function MuteIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M4 9v6h4l5 5V4L8 9H4z" fill="rgba(244,244,242,0.9)" />
      <path d="M17 8l4 8M21 8l-4 8" stroke="rgba(244,244,242,0.9)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function UnmuteIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M4 9v6h4l5 5V4L8 9H4z" fill="rgba(244,244,242,0.9)" />
      <path
        d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"
        stroke="rgba(244,244,242,0.9)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Shared chrome for Gallery, Bio (reopened), and Contact — the hamburger
 * menu, the corner nav (see CornerNav), and the mute toggle. Each deck
 * section's own list page (SectionDeckView) renders HamburgerMenu and
 * CornerNav directly instead of this whole bundle, since the deck has no
 * audio at all (see lib/audio-context.tsx) and so no mute button belongs
 * there. Individual track/player pages within the deck get neither this
 * nor CornerNav, matching the deck's own existing rule for the hamburger
 * (SYSTEM_UPDATE_PROMPT_25.md).
 */
export function ExperienceChrome() {
  const { muted, toggleMute } = useAudio();

  return (
    <>
      <HamburgerMenu />
      <CornerNav />

      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Unmute background music" : "Mute background music"}
        className="glass-surface fixed bottom-6 left-6 z-40 flex h-11 w-11 items-center justify-center"
        style={{ "--glass-radius": "9999px" } as CSSProperties}
      >
        {muted ? <MuteIcon /> : <UnmuteIcon />}
      </button>
    </>
  );
}
