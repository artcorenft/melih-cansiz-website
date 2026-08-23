"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { WireframeGrid } from "@/components/world/WireframeGrid";
import { fluidSpring } from "@/lib/motion";

export function IntroSequence({ onComplete }: { onComplete: () => void }) {
  const [showSecondWord, setShowSecondWord] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setShowSecondWord(true), 900);
    const t2 = window.setTimeout(() => setExiting(true), 2700);
    const t3 = window.setTimeout(onComplete, 3300);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={fluidSpring}
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-void"
    >
      <div className="intro-grid-drift absolute inset-0 opacity-60">
        <WireframeGrid />
      </div>
      <motion.div layout className="relative flex items-center justify-center gap-4">
        <motion.span
          layout
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={fluidSpring}
          className="font-display text-5xl font-medium tracking-tight text-metal-100 sm:text-6xl lg:text-7xl"
        >
          Melih
        </motion.span>
        {showSecondWord && (
          <motion.span
            layout
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={fluidSpring}
            className="font-display text-5xl font-medium tracking-tight text-metal-100 sm:text-6xl lg:text-7xl"
          >
            Cansız
          </motion.span>
        )}
      </motion.div>
    </motion.div>
  );
}
