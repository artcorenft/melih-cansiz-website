"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { fluidSpring } from "@/lib/motion";
import {
  getCoverPath,
  getOrderedReleases,
  type PersonaSlug,
} from "@/lib/releases";

// More items -> smaller type, via container-query height so this tracks
// the square's actual box rather than the viewport. Dividing straight by
// count works for a page whose count hasn't changed, but Mix & Mastering
// shrank 24->18 (SYSTEM_UPDATE_PROMPT_20.md Section 3) — dividing by the
// new count alone would jump its text ~33% larger, when the freed-up space
// only calls for a deliberate, small ~1-2% bump. This divisor overrides
// just that one page; every other section (including the new 10-entry
// Collaboration) still divides by its own live release count, which
// already lands it between the short- and long-list scales on its own.
const FONT_DIVISOR_OVERRIDE: Partial<Record<PersonaSlug, number>> = {
  "mix-mastering": 23.6, // 58/23.6 ≈ 2.458cqh vs the old 58/24 ≈ 2.417cqh (+1.7%)
};

/**
 * Lives entirely inside the deck's center square for Farabi/OKKHIO: the
 * full release list, fitted with no scrolling, plus the black-idle /
 * full-bleed-cover-on-hover background swap — all bounded to the square.
 */
export function PersonaSectionContent({ persona }: { persona: PersonaSlug }) {
  const router = useRouter();
  const releases = useMemo(() => getOrderedReleases(persona), [persona]);
  const [hoveredPos, setHoveredPos] = useState<number | null>(null);
  const hovered = hoveredPos !== null ? releases[hoveredPos] : null;

  const divisor = FONT_DIVISOR_OVERRIDE[persona] ?? releases.length;
  const fontSizeExpr = `clamp(8px, calc(58cqh / ${divisor}), 28px)`;

  return (
    <div className="relative h-full w-full overflow-hidden">
      <AnimatePresence>
        {hovered && (
          <motion.div
            key={hovered.index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fluidSpring}
            className="absolute inset-0"
          >
            <Image
              src={getCoverPath(persona, hovered)}
              alt=""
              fill
              sizes="560px"
              className="object-cover"
              priority
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(5,5,5,0.78) 0%, rgba(5,5,5,0.3) 38%, rgba(5,5,5,0.6) 100%)",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className="relative flex h-full w-full flex-col items-center justify-evenly"
        style={{ padding: "8% 6%", containerType: "size" } as CSSProperties}
      >
        {releases.map((release, pos) => {
          const isHovered = hoveredPos === pos;
          const isDimmed = hoveredPos !== null && !isHovered;

          return (
            <motion.div
              key={release.index}
              onMouseEnter={() => setHoveredPos(pos)}
              onMouseLeave={() => setHoveredPos(null)}
              onClick={() => router.push(`/${persona}/${release.index}`)}
              animate={{
                scale: isHovered ? 1.55 : isDimmed ? 0.78 : 1,
                opacity: isHovered ? 1 : isDimmed ? 0.2 : 0.92,
              }}
              transition={fluidSpring}
              style={{ fontSize: fontSizeExpr, transformOrigin: "center" }}
              className="flex w-full shrink-0 cursor-pointer items-baseline justify-center gap-[0.4em] leading-none"
            >
              <span
                className="shrink-0 text-right font-mono text-metal-700"
                style={{ fontSize: "0.5em", width: "1.8em" }}
              >
                {String(pos).padStart(2, "0")}
              </span>
              <span
                className="truncate font-display font-medium tracking-tight text-metal-100"
                style={{ fontSize: "1em" }}
              >
                {release.title}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
