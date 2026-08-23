"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isSectionSlug } from "@/lib/sections";

type AudioContextValue = {
  muted: boolean;
  hasEntered: boolean;
  toggleMute: () => void;
  enterSite: (withMusic: boolean) => void;
  markEntered: () => void;
};

const AudioCtx = createContext<AudioContextValue | null>(null);

/** The Projects deck (`/[section]`, `/[section]/[index]`) is its own
 * separate experience with no audio, by design — everything else (Gallery,
 * Bio, Contact) shares one continuous audio context. */
function isDeckPath(pathname: string): boolean {
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  return !!firstSegment && isSectionSlug(firstSegment);
}

/**
 * Owns the single, persistent <audio> element and the shared mute/entered
 * state for Gallery + Bio + Contact. Mounted once at the root layout so it
 * never unmounts across navigation between those three pages — only the
 * page-level content swaps, the audio element and its playback position
 * survive. Watches the route to pause on the Projects deck and resume
 * automatically on return, per SYSTEM_UPDATE_PROMPT_17.md Section 2.
 */
export function AudioProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [muted, setMuted] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const wasPlayingBeforeDeck = useRef(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isDeckPath(pathname)) {
      if (!audio.paused) {
        wasPlayingBeforeDeck.current = true;
        audio.pause();
      }
    } else if (wasPlayingBeforeDeck.current) {
      wasPlayingBeforeDeck.current = false;
      audio.play().catch(() => {});
    }
  }, [pathname]);

  function enterSite(withMusic: boolean) {
    const audio = audioRef.current;
    if (audio) {
      audio.muted = !withMusic;
      audio.play().catch(() => {});
    }
    setMuted(!withMusic);
    setHasEntered(true);
  }

  function markEntered() {
    setHasEntered(true);
  }

  function toggleMute() {
    setMuted((current) => {
      const next = !current;
      const audio = audioRef.current;
      if (audio) {
        audio.muted = next;
        if (!next) audio.play().catch(() => {});
      }
      return next;
    });
  }

  return (
    <AudioCtx.Provider value={{ muted, hasEntered, toggleMute, enterSite, markEntered }}>
      <audio ref={audioRef} src="/homepage/music/aries.wav" loop muted={muted} />
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error("useAudio must be used within AudioProvider");
  return ctx;
}
