"use client";

import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { HamburgerMenu } from "@/components/HamburgerMenu";
import { SECTION_ORDER } from "@/lib/sections";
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
 * menu, the Bio/Projects/Contact corner nav, and the mute toggle. The
 * Projects deck intentionally does not use this: it has its own hamburger
 * only, no corner nav, and no audio (see lib/audio-context.tsx).
 *
 * The corner nav uses brightness alone (no color) for hierarchy: Bio is
 * dimmest, Contact brighter, Projects full white and slightly bolder as
 * the primary call to action.
 */
export function ExperienceChrome() {
  const router = useRouter();
  const { muted, toggleMute } = useAudio();

  return (
    <>
      <HamburgerMenu />

      <div className="fixed top-7 right-6 z-40 flex items-center gap-8 font-display tracking-wide">
        <button
          type="button"
          onClick={() => router.push("/?screen=gallery")}
          className="text-base font-medium text-metal-500 transition-colors duration-200 hover:text-metal-300"
        >
          Gallery
        </button>
        <button
          type="button"
          onClick={() => router.push("/?screen=bio")}
          className="text-base font-medium text-metal-500 transition-colors duration-200 hover:text-metal-300"
        >
          Bio
        </button>
        <button
          type="button"
          onClick={() => router.push(`/${SECTION_ORDER[0]}`)}
          className="text-lg font-semibold text-white transition-transform duration-200 hover:scale-[1.04]"
        >
          Projects
        </button>
        <button
          type="button"
          onClick={() => router.push("/contact")}
          className="text-base font-medium text-metal-100 transition-colors duration-200 hover:text-white"
        >
          Contact
        </button>
      </div>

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
