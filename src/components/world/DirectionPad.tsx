"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";

const IDLE_SIZE = 64;
const HOVER_SIZE = 112;
const IDLE_OPACITY = 0.22;
const HOVER_OPACITY = 0.95;
const GROW_TRANSITION = { duration: 0.18, ease: [0.22, 1, 0.36, 1] } as const;
const SHRINK_TRANSITION = { duration: 0.65, ease: [0.4, 0, 0.2, 1] } as const;
const SHRINK_DELAY_MS = 2000;
const PAN_SPEED = 15; // px panned per animation frame while a zone is held

type Direction = "up" | "right" | "down" | "left";

// Panning "up" means revealing content above the current view, which (by
// the same convention middle-click-drag already uses) moves the content
// itself DOWN on screen — the same relationship as dragging downward.
const DIRECTION_VECTOR: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: 1 },
  down: { dx: 0, dy: -1 },
  left: { dx: 1, dy: 0 },
  right: { dx: -1, dy: 0 },
};

const CENTER = 50;
const R_OUTER = 48;
const R_INNER = 21;

function annularSectorPath(startDeg: number, endDeg: number): string {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const point = (r: number, deg: number) => [
    CENTER + r * Math.cos(toRad(deg)),
    CENTER + r * Math.sin(toRad(deg)),
  ];
  const [x1, y1] = point(R_OUTER, startDeg);
  const [x2, y2] = point(R_OUTER, endDeg);
  const [x3, y3] = point(R_INNER, endDeg);
  const [x4, y4] = point(R_INNER, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${R_OUTER} ${R_OUTER} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${R_INNER} ${R_INNER} 0 ${largeArc} 0 ${x4} ${y4} Z`;
}

// Small chevron centered on `angleDeg`, pointing outward, drawn at radius r.
function chevron(angleDeg: number): string {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const r = (R_OUTER + R_INNER) / 2;
  const half = 9;
  const tip = [CENTER + (r + 6) * Math.cos(toRad(angleDeg)), CENTER + (r + 6) * Math.sin(toRad(angleDeg))];
  const a1 = angleDeg - half;
  const a2 = angleDeg + half;
  const back = [CENTER + (r - 6) * Math.cos(toRad(a1)), CENTER + (r - 6) * Math.sin(toRad(a1))];
  const back2 = [CENTER + (r - 6) * Math.cos(toRad(a2)), CENTER + (r - 6) * Math.sin(toRad(a2))];
  return `M ${back[0]} ${back[1]} L ${tip[0]} ${tip[1]} L ${back2[0]} ${back2[1]}`;
}

const ZONES: { direction: Direction; range: [number, number]; arrowAngle: number }[] = [
  { direction: "up", range: [225, 315], arrowAngle: 270 },
  { direction: "right", range: [-45, 45], arrowAngle: 0 },
  { direction: "down", range: [45, 135], arrowAngle: 90 },
  { direction: "left", range: [135, 225], arrowAngle: 180 },
];

/**
 * Trackpad-free fallback for panning the Gallery canvas — four directional
 * zones in a ring, panning continuously while held. Deliberately knows
 * nothing about WorldCanvas's own drag/click state (`drag.current`,
 * pointer capture on the canvas container, the click-vs-drag history that
 * caused real bugs earlier in this project) — its only contract with the
 * outside world is calling `onPan(dx, dy)` repeatedly while a zone is
 * pressed. Its own pointer capture is scoped to its own small SVG zone
 * elements, entirely separate from the canvas container.
 */
export function DirectionPad({ onPan }: { onPan: (dx: number, dy: number) => void }) {
  const [hovered, setHovered] = useState(false);
  const shrinkTimeout = useRef<number | null>(null);
  const activeDirection = useRef<Direction | null>(null);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shrinkTimeout.current) window.clearTimeout(shrinkTimeout.current);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  function handlePointerEnter() {
    if (shrinkTimeout.current) {
      window.clearTimeout(shrinkTimeout.current);
      shrinkTimeout.current = null;
    }
    setHovered(true);
  }

  function handlePointerLeave() {
    // Stay enlarged for a couple seconds before shrinking — the custom
    // hand cursor's click point isn't always exactly where it visually
    // looks, so an instant shrink-on-leave could pull the target out from
    // under an imprecise cursor mid-interaction.
    shrinkTimeout.current = window.setTimeout(() => {
      setHovered(false);
      shrinkTimeout.current = null;
    }, SHRINK_DELAY_MS);
  }

  function stepPan() {
    const direction = activeDirection.current;
    if (!direction) return;
    const { dx, dy } = DIRECTION_VECTOR[direction];
    onPan(dx * PAN_SPEED, dy * PAN_SPEED);
    rafId.current = requestAnimationFrame(stepPan);
  }

  function handleZoneDown(direction: Direction, event: React.PointerEvent<SVGPathElement>) {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    activeDirection.current = direction;
    if (rafId.current) cancelAnimationFrame(rafId.current);
    rafId.current = requestAnimationFrame(stepPan);
  }

  function handleZoneUp(event: React.PointerEvent<SVGPathElement>) {
    event.stopPropagation();
    activeDirection.current = null;
    if (rafId.current) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
  }

  return (
    <motion.div
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      animate={{
        width: hovered ? HOVER_SIZE : IDLE_SIZE,
        height: hovered ? HOVER_SIZE : IDLE_SIZE,
        opacity: hovered ? HOVER_OPACITY : IDLE_OPACITY,
      }}
      transition={hovered ? GROW_TRANSITION : SHRINK_TRANSITION}
      className="glass-surface fixed bottom-6 right-6 z-40 flex items-center justify-center"
      style={{ "--glass-radius": "9999px" } as CSSProperties}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full" style={{ touchAction: "none" }}>
        {ZONES.map(({ direction, range, arrowAngle }) => (
          <g key={direction}>
            <path
              d={annularSectorPath(range[0], range[1])}
              className="cursor-pointer fill-white/5 transition-colors duration-150 hover:fill-white/20 active:fill-white/30"
              onPointerDown={(e) => handleZoneDown(direction, e)}
              onPointerUp={handleZoneUp}
              onPointerCancel={handleZoneUp}
            />
            <path
              d={chevron(arrowAngle)}
              fill="none"
              stroke="rgba(244,244,242,0.85)"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              pointerEvents="none"
            />
          </g>
        ))}
      </svg>
    </motion.div>
  );
}
