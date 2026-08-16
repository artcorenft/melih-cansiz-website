import { GlassCard } from "@/components/GlassCard";

/**
 * YouTube has no fixed-height embed convention like Spotify's — it must
 * stay in its native 16:9 aspect ratio at any width, so this uses a
 * responsive aspect-ratio wrapper instead of EmbedCard's fixed `height`.
 */
export function YouTubeEmbed({ src, title }: { src: string; title: string }) {
  return (
    <GlassCard
      radius={28}
      className="mx-auto w-full overflow-hidden p-2 shadow-[0_0_60px_-15px_rgba(216,220,226,0.25)]"
    >
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 9", borderRadius: 20 }}>
        <iframe
          title={title}
          src={src}
          className="absolute inset-0 h-full w-full"
          style={{ border: "none" }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
        />
      </div>
    </GlassCard>
  );
}
