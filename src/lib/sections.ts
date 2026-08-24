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

/** The section centered/focused by default on first entry into the deck
 * (e.g. via the "Projects" corner nav link) — intentionally separate from
 * SECTION_ORDER[0], since the loop order itself (Collaboration first)
 * stays fixed regardless of which section greets a new visitor
 * (SYSTEM_UPDATE_PROMPT_26.md). */
export const DEFAULT_DECK_SLUG: SectionSlug = "farabi";

export const SECTION_LABEL: Record<SectionSlug, string> = PERSONA_LABEL;

export function isSectionSlug(value: string): value is SectionSlug {
  return (SECTION_ORDER as string[]).includes(value);
}
