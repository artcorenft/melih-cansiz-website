"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion } from "framer-motion";
import { DECK_CARD_SIZE, fluidSpring } from "@/lib/motion";
import { SECTION_ORDER } from "@/lib/sections";
import { SectionLabelCard } from "@/components/SectionLabelCard";

const WINDOW_OFFSETS = [-2, -1, 0, 1, 2];

/**
 * Two-tier depth: center (dominant, active section) -> near (~15-20%
 * peeking past center's edge) -> far (a further, still-visible step of
 * reduction). Five squares total, one per neighboring site section.
 */
const SLOT_STYLE: Record<
  number,
  { x: string; scale: number; opacity: number; z: number; radius: number }
> = {
  0: { x: "0%", scale: 1, opacity: 1, z: 30, radius: 32 },
  1: { x: "26%", scale: 0.78, opacity: 0.72, z: 20, radius: 24 },
  [-1]: { x: "-26%", scale: 0.78, opacity: 0.72, z: 20, radius: 24 },
  2: { x: "63%", scale: 0.56, opacity: 0.45, z: 10, radius: 18 },
  [-2]: { x: "-63%", scale: 0.56, opacity: 0.45, z: 10, radius: 18 },
};

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

export function SectionDeck({
  activeIndex,
  onSelect,
  centerContent,
}: {
  activeIndex: number;
  onSelect: (index: number) => void;
  centerContent: ReactNode;
}) {
  const len = SECTION_ORDER.length;
  const slots = WINDOW_OFFSETS.map((offset) => {
    const index = mod(activeIndex + offset, len);
    return { offset, index, section: SECTION_ORDER[index] };
  });

  const rootStyle = { "--card": DECK_CARD_SIZE } as CSSProperties;

  return (
    <div style={rootStyle} className="mx-auto">
      <div
        className="relative mx-auto"
        style={{ width: "var(--card)", height: "var(--card)" }}
      >
        {slots.map(({ offset, index, section }) => {
          const style = SLOT_STYLE[offset];
          const isCenter = offset === 0;
          const layoutStyle: CSSProperties = {
            width: "var(--card)",
            height: "var(--card)",
            left: "50%",
            marginLeft: "calc(var(--card) / -2)",
            top: 0,
            zIndex: style.z,
          };

          if (isCenter) {
            return (
              <motion.div
                key={section}
                animate={{ x: style.x, scale: style.scale, opacity: style.opacity }}
                transition={fluidSpring}
                style={
                  {
                    ...layoutStyle,
                    "--glass-radius": `${style.radius}px`,
                  } as CSSProperties
                }
                className="glass-surface glass-surface--opaque absolute overflow-hidden"
              >
                {/* Idle-state metallic surface: a real light-catching gradient
                    at rest, not just during hover. Sits behind centerContent,
                    so the cover-art hover layer (for Farabi/OKKHIO) still
                    fully replaces it when active. */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(244,244,242,0.32) 0%, rgba(216,220,226,0.12) 22%, rgba(20,20,22,0.2) 55%, rgba(0,0,0,0.55) 100%)",
                  }}
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(65% 55% at 12% 8%, rgba(255,255,255,0.28), transparent 60%)",
                  }}
                />
                {centerContent}
              </motion.div>
            );
          }

          return (
            <SectionLabelCard
              key={section}
              section={section}
              x={style.x}
              scale={style.scale}
              opacity={style.opacity}
              radius={style.radius}
              align={offset < 0 ? "left" : "right"}
              layoutStyle={layoutStyle}
              onClick={() => onSelect(index)}
            />
          );
        })}
      </div>
    </div>
  );
}
