import { notFound } from "next/navigation";
import { PlayerView } from "@/components/PlayerView";
import { getOrderedReleases } from "@/lib/releases";
import { isSectionSlug } from "@/lib/sections";

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ section: string; index: string }>;
}) {
  const { section, index } = await params;
  if (!isSectionSlug(section)) notFound();

  const releases = getOrderedReleases(section);
  const releaseIndex = Number(index);
  const pos = releases.findIndex((r) => r.index === releaseIndex);
  if (pos === -1) notFound();

  return <PlayerView persona={section} releases={releases} pos={pos} />;
}
