"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { EmbedCard } from "@/components/EmbedCard";
import { SpotifyPlayerEmbed } from "@/components/SpotifyPlayerEmbed";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";
import { LinkedInEmbed } from "@/components/LinkedInEmbed";
import { PageFade } from "@/components/PageFade";
import { softSpring } from "@/lib/motion";
import {
  SOUNDCLOUD_EMBED_HEIGHT,
  getSpotifyUri,
  resolveSoundCloudEmbedUrl,
} from "@/lib/embeds";
import type { PersonaSlug, Release } from "@/lib/releases";

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

const SWIPE_THRESHOLD = 60;

export function PlayerView({
  persona,
  releases,
  pos: initialPos,
}: {
  persona: PersonaSlug;
  releases: Release[];
  pos: number;
}) {
  const router = useRouter();
  const len = releases.length;

  // Navigation is handled client-side (history.pushState, not router.push)
  // so this component never unmounts on next/prev — that's what lets the
  // Spotify controller below survive across track changes instead of the
  // iframe reloading paused every time.
  const [pos, setPos] = useState(initialPos);
  const [autoplayIntent, setAutoplayIntent] = useState(false);
  const release = releases[pos];
  const touchStartX = useRef<number | null>(null);

  const hrefFor = useCallback(
    (p: number) => `/${persona}/${releases[p].index}`,
    [persona, releases]
  );

  const navigate = useCallback(
    (direction: 1 | -1) => {
      const newPos = mod(pos + direction, len);
      setAutoplayIntent(true);
      setPos(newPos);
      window.history.pushState(null, "", hrefFor(newPos));
    },
    [pos, len, hrefFor]
  );

  useEffect(() => {
    function handlePopState() {
      const segments = window.location.pathname.split("/").filter(Boolean);
      const idx = Number(segments[segments.length - 1]);
      const newPos = releases.findIndex((r) => r.index === idx);
      if (newPos !== -1) {
        setAutoplayIntent(false);
        setPos(newPos);
      }
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [releases]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") navigate(-1);
      if (event.key === "ArrowRight") navigate(1);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  function handleTouchStart(event: React.TouchEvent) {
    touchStartX.current = event.touches[0].clientX;
  }
  function handleTouchEnd(event: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (delta > SWIPE_THRESHOLD) navigate(-1);
    else if (delta < -SWIPE_THRESHOLD) navigate(1);
  }

  const hasNote = Boolean(release.credit || release.note);

  return (
    <PageFade>
      <div
        className="relative min-h-dvh bg-void pb-24"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          aria-label="Back"
          onClick={() => router.push(`/${persona}`)}
          className="fixed top-6 left-6 z-50 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-glass-border bg-glass-fill text-metal-100 backdrop-blur-xl transition-colors hover:bg-white/[0.08]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 18l-6-6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <NavArrow direction="left" onClick={() => navigate(-1)} />
        <NavArrow direction="right" onClick={() => navigate(1)} />

        <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col items-center justify-center gap-10 px-6 py-20 lg:gap-12">
          <header className="flex flex-col items-center gap-3 text-center">
            <h1 className="font-display text-5xl font-medium tracking-tight text-metal-100 sm:text-6xl lg:text-7xl">
              {release.title}
            </h1>
            {hasNote && (
              <p className="max-w-xl font-body text-base text-metal-500">
                {release.credit && <span>{release.credit}</span>}
                {release.credit && release.note && <span> — </span>}
                {release.note && <span>{release.note}</span>}
              </p>
            )}
          </header>

          <div className="w-full max-w-3xl">
            {release.source === "spotify" ? (
              <SpotifyPlayerEmbed
                uri={getSpotifyUri(release.embedUrl)}
                title={release.title}
                autoplay={autoplayIntent}
              />
            ) : release.source === "youtube" ? (
              <YouTubeEmbed src={release.embedUrl} title={release.title} />
            ) : release.source === "linkedin" ? (
              <LinkedInEmbed
                src={release.embedUrl}
                title={release.title}
                width={release.embedWidth}
                height={release.embedHeight}
              />
            ) : (
              <EmbedCard
                src={resolveSoundCloudEmbedUrl(release, autoplayIntent)}
                height={SOUNDCLOUD_EMBED_HEIGHT}
                title={release.title}
              />
            )}
          </div>
        </div>
      </div>
    </PageFade>
  );
}

function NavArrow({
  direction,
  onClick,
}: {
  direction: "left" | "right";
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      aria-label={direction === "left" ? "Previous release" : "Next release"}
      onClick={onClick}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      transition={softSpring}
      className={`fixed top-1/2 z-40 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-glass-border bg-glass-fill text-metal-100 backdrop-blur-xl sm:flex ${
        direction === "left" ? "left-4 lg:left-10" : "right-4 lg:right-10"
      }`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path
          d={direction === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.button>
  );
}
