"use client";

import { motion } from "framer-motion";
import { softSpring } from "@/lib/motion";

export function PageFade({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={softSpring}
    >
      {children}
    </motion.div>
  );
}
