"use client";

import { useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { motion, useSpring } from "framer-motion";
import { HamburgerMenu } from "@/components/HamburgerMenu";
import { fluidSpring } from "@/lib/motion";

type Side = "left" | "right";

const PANELS: { side: Side; label: string; href: string; cornerX: string }[] = [
  // Farabi's brightest point sits at its outer-left corner (away from the
  // shared center divider); OKKHIO mirrors that at its outer-right corner.
  { side: "left", label: "Farabi", href: "/farabi", cornerX: "0%" },
  { side: "right", label: "OKKHIO", href: "/okkhio", cornerX: "100%" },
];

export function HomeSplit() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [expanding, setExpanding] = useState<Side | null>(null);

  const leftGrow = useSpring(1, fluidSpring);
  const rightGrow = useSpring(1, fluidSpring);
  const gap = useSpring(16, fluidSpring);
  const leftRadius = useSpring(28, fluidSpring);
  const rightRadius = useSpring(28, fluidSpring);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (expanding) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const fraction = Math.min(
      1,
      Math.max(0, (event.clientX - rect.left) / rect.width)
    );
    const bias = (0.5 - fraction) * 0.7; // -0.35..0.35
    leftGrow.set(1 + bias);
    rightGrow.set(1 - bias);
  }

  function handlePointerLeave() {
    if (expanding) return;
    leftGrow.set(1);
    rightGrow.set(1);
  }

  function handleSelect(side: Side, href: string) {
    if (expanding) return;
    setExpanding(side);
    gap.set(0);
    if (side === "left") {
      leftGrow.set(48);
      rightGrow.set(0.001);
      leftRadius.set(0);
    } else {
      rightGrow.set(48);
      leftGrow.set(0.001);
      rightRadius.set(0);
    }
    window.setTimeout(() => router.push(href), 560);
  }

  return (
    <div className="relative h-dvh w-dvw overflow-hidden bg-void">
      <HamburgerMenu />
      <motion.div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ gap }}
        className="flex h-full w-full p-4"
      >
        {PANELS.map(({ side, label, href, cornerX }) => (
          <motion.button
            key={side}
            type="button"
            aria-label={`Enter ${label}`}
            onClick={() => handleSelect(side, href)}
            style={{
              flexGrow: side === "left" ? leftGrow : rightGrow,
              borderRadius: side === "left" ? leftRadius : rightRadius,
            }}
            animate={{
              opacity: expanding && expanding !== side ? 0 : 1,
            }}
            transition={fluidSpring}
            className="relative flex min-w-0 flex-1 cursor-pointer items-center justify-center overflow-hidden border border-glass-border bg-surface-0"
          >
            {/* Solid near-black surface with one faint hint of light at the
                panel's outer corner — no animation, no frame, no bevel. */}
            <div
              className="home-panel-surface"
              style={{ "--corner-x": cornerX } as CSSProperties}
            />
            <div className="grain-overlay" />
            <span className="relative font-display text-[12vw] font-medium tracking-tight text-metal-100 sm:text-[9vw] lg:text-[6.5vw]">
              {label}
            </span>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}
