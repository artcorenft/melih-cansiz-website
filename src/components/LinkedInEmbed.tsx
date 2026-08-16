import { GlassCard } from "@/components/GlassCard";

// LinkedIn's default compact size (504x399) reads too small to comfortably
// watch. Scaling both dimensions by the same factor enlarges it moderately
// while keeping its exact aspect ratio intact (no distortion).
const SCALE = 1.3;

/**
 * LinkedIn's compact post embed is a fixed-size widget — unlike Spotify
 * (fixed height/flexible width) or YouTube (fully responsive), it must
 * never be stretched. Centered as-is inside the same glass frame used by
 * every other embed type, just at a moderately larger fixed size.
 */
export function LinkedInEmbed({
  src,
  title,
  width = 504,
  height = 399,
}: {
  src: string;
  title: string;
  width?: number;
  height?: number;
}) {
  const scaledWidth = Math.round(width * SCALE);
  const scaledHeight = Math.round(height * SCALE);

  return (
    <GlassCard
      radius={28}
      className="mx-auto w-fit overflow-hidden p-2 shadow-[0_0_60px_-15px_rgba(216,220,226,0.25)]"
    >
      <iframe
        title={title}
        src={src}
        width={scaledWidth}
        height={scaledHeight}
        style={{ borderRadius: 20, border: "none", display: "block" }}
        allow="clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
      />
    </GlassCard>
  );
}
