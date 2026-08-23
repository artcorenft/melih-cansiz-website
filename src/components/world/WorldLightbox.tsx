"use client";

import { AnimatePresence, motion } from "framer-motion";
import { WORLD_LAYOUT } from "@/lib/world";
import { fluidSpring } from "@/lib/motion";

// Arrows anchor to a fixed virtual 16:9 box centered on screen — their
// position never depends on the focused photo's real aspect ratio.
const VIRTUAL_BOX_WIDTH = "min(72vw, 1100px)";
const VIRTUAL_BOX_ASPECT = 16 / 9;

function ArrowPlaceholder({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
      <path
        d={direction === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"}
        stroke="rgba(244,244,242,0.95)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WorldLightbox({
  sequenceIndex,
  onNavigate,
  onClose,
}: {
  sequenceIndex: number;
  onNavigate: (direction: 1 | -1) => void;
  onClose: () => void;
}) {
  const item = WORLD_LAYOUT[sequenceIndex];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={fluidSpring}
      className="fixed inset-0 z-[150] flex items-center justify-center"
    >
      {/* Blur + darken only, deliberately no optical warp (explored and
          dropped per SYSTEM_UPDATE_PROMPT_19.md Section 5) — both values
          bumped up from the previous plain darken-only treatment so the
          background photos read as clearly out of focus, not just dimmed. */}
      <div
        className="absolute inset-0 bg-void/88"
        style={{ backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)" }}
        onClick={onClose}
      />

      {/* Virtual 16:9 box driving fixed arrow placement */}
      <div
        className="pointer-events-none relative flex items-center justify-center"
        style={{ width: VIRTUAL_BOX_WIDTH, aspectRatio: VIRTUAL_BOX_ASPECT }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={`photo-${item.photo.id}`}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={fluidSpring}
            src={`/homepage/photos/${item.photo.file}`}
            alt=""
            className="pointer-events-auto max-h-[80vh] max-w-[80vw] rounded-lg object-contain shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
          />
        </AnimatePresence>

        <button
          type="button"
          aria-label="Previous"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(-1);
          }}
          className="glass-surface pointer-events-auto absolute top-1/2 flex h-14 w-14 -translate-y-1/2 items-center justify-center transition-transform duration-300 hover:scale-110"
          style={{ left: -72, "--glass-radius": "9999px" } as React.CSSProperties}
        >
          <ArrowPlaceholder direction="left" />
        </button>
        <button
          type="button"
          aria-label="Next"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(1);
          }}
          className="glass-surface pointer-events-auto absolute top-1/2 flex h-14 w-14 -translate-y-1/2 items-center justify-center transition-transform duration-300 hover:scale-110"
          style={{ right: -72, "--glass-radius": "9999px" } as React.CSSProperties}
        >
          <ArrowPlaceholder direction="right" />
        </button>
      </div>
    </motion.div>
  );
}
