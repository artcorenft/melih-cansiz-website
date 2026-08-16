import { PERSONA_LABEL, type PersonaSlug } from "@/lib/releases";

/** Every top-level section now has real release data — no placeholders. */
export type SectionSlug = PersonaSlug;

/** The six top-level sections, in fixed cyclic order for the deck. */
export const SECTION_ORDER: SectionSlug[] = [
  "collaboration",
  "farabi",
  "okkhio",
  "mix-mastering",
  "post-production",
  "dj-performance",
];

export const SECTION_LABEL: Record<SectionSlug, string> = PERSONA_LABEL;

export function isSectionSlug(value: string): value is SectionSlug {
  return (SECTION_ORDER as string[]).includes(value);
}
