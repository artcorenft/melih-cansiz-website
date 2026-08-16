import { GlassCard } from "@/components/GlassCard";

export function EmbedCard({
  src,
  height,
  title,
  onLoad,
}: {
  src: string;
  height: number;
  title: string;
  onLoad?: () => void;
}) {
  return (
    <GlassCard
      radius={28}
      className="mx-auto w-full overflow-hidden p-2 shadow-[0_0_60px_-15px_rgba(216,220,226,0.25)]"
    >
      <iframe
        title={title}
        src={src}
        width="100%"
        height={height}
        style={{ borderRadius: 20, border: "none", display: "block" }}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        onLoad={onLoad}
      />
    </GlassCard>
  );
}
