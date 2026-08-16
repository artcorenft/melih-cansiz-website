import { notFound } from "next/navigation";
import { SectionDeckView } from "@/components/SectionDeckView";
import { isSectionSlug, SECTION_ORDER } from "@/lib/sections";

export function generateStaticParams() {
  return SECTION_ORDER.map((section) => ({ section }));
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!isSectionSlug(section)) notFound();

  return <SectionDeckView initialSlug={section} />;
}
