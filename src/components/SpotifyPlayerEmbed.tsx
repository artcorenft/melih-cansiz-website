"use client";

import { useEffect, useRef } from "react";
import { GlassCard } from "@/components/GlassCard";
import { SPOTIFY_EMBED_HEIGHT } from "@/lib/embeds";
import { loadSpotifyIframeApi, type SpotifyController } from "@/lib/spotifyIframeApi";

/**
 * Renders Spotify tracks via the official IFrame API rather than a plain
 * `<iframe src=...>`. As long as this component stays mounted (i.e. the
 * user keeps navigating within Spotify releases), it keeps ONE controller
 * alive and calls `loadUri` + `play` on it — swapping a raw iframe `src`
 * always reloads paused, which is exactly the bug this avoids.
 */
export function SpotifyPlayerEmbed({
  uri,
  title,
  autoplay,
}: {
  uri: string;
  title: string;
  autoplay: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SpotifyController | null>(null);
  const mountedUriRef = useRef<string | null>(null);

  // Create the controller once, for the lifetime of this component instance.
  useEffect(() => {
    let cancelled = false;
    loadSpotifyIframeApi().then((IFrameAPI) => {
      if (cancelled || !containerRef.current) return;
      IFrameAPI.createController(
        containerRef.current,
        { uri, width: "100%", height: SPOTIFY_EMBED_HEIGHT },
        (controller) => {
          if (cancelled) return;
          controllerRef.current = controller;
          mountedUriRef.current = uri;
          if (autoplay) controller.play();
        }
      );
    });
    return () => {
      cancelled = true;
      controllerRef.current?.destroy?.();
      controllerRef.current = null;
    };
    // Mount-only: this establishes ONE controller for this component's
    // lifetime. Subsequent track changes are handled by the effect below,
    // which reuses the same controller instead of recreating it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reuse the existing controller when navigating to a different track.
  useEffect(() => {
    if (!controllerRef.current || mountedUriRef.current === uri) return;
    mountedUriRef.current = uri;
    controllerRef.current.loadUri(uri);
    if (autoplay) controllerRef.current.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uri]);

  return (
    <GlassCard
      radius={28}
      className="mx-auto w-full overflow-hidden p-2 shadow-[0_0_60px_-15px_rgba(216,220,226,0.25)]"
    >
      <div
        ref={containerRef}
        role="group"
        aria-label={title}
        style={{ minHeight: SPOTIFY_EMBED_HEIGHT, borderRadius: 20, overflow: "hidden" }}
      />
    </GlassCard>
  );
}
