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

  // More items -> smaller type, via container-query height so this tracks
  // the square's actual box rather than the viewport.
  const fontSizeExpr = `clamp(8px, calc(58cqh / ${releases.length}), 28px)`;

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
