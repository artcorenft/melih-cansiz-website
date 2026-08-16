"use client";

import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import { fluidSpring } from "@/lib/motion";
import { SECTION_LABEL, type SectionSlug } from "@/lib/sections";

/**
 * A near/far deck square. It only ever shows the section's name — never
 * release or cover-art content, which lives exclusively in the center
 * square. Approaching/hovering signals "click to make this the new center".
 */
export function SectionLabelCard({
  section,
  x,
  scale,
  opacity,
  radius,
  align,
  layoutStyle,
  onClick,
}: {
  section: SectionSlug;
  x: string;
  scale: number;
  opacity: number;
  radius: number;
  align: "left" | "right";
  layoutStyle: CSSProperties;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      aria-label={`Switch to ${SECTION_LABEL[section]}`}
      onClick={onClick}
      animate={{ x, scale, opacity }}
      whileHover={{ scale: scale * 1.05, opacity: Math.min(1, opacity + 0.35) }}
      transition={fluidSpring}
      style={
        {
          ...layoutStyle,
          "--glass-radius": `${radius}px`,
          containerType: "inline-size",
        } as CSSProperties
      }
      className={`glass-surface glass-surface--opaque group absolute flex cursor-pointer items-center overflow-hidden ${
        align === "left" ? "justify-start" : "justify-end"
      }`}
    >
      {/* Every square (near and far alike) is fully opaque — squares
          overlap by design, and a translucent fill would let whatever
          sits behind bleed through, near squares showing far-square text. */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(120% 90% at 50% -10%, rgba(244,244,242,0.42), transparent 62%)",
        }}
      />
      <span
        className={`relative font-display font-medium leading-tight tracking-tight text-metal-100 ${
          align === "left" ? "pl-4" : "pr-4"
        }`}
        style={{ fontSize: "clamp(10px, 2.6cqw, 18px)" }}
      >
        {SECTION_LABEL[section]}
      </span>
    </motion.button>
  );
}
