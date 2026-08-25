"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  TILE_WIDTH,
  TILE_HEIGHT,
  WORLD_LAYOUT,
  WORLD_FILLERS,
  mod,
} from "@/lib/world";
import { WireframeGrid } from "@/components/world/WireframeGrid";
import { PhotoTile } from "@/components/world/PhotoTile";

const TILE_COPIES = [-1, 0, 1];
// More generous than the original 6px — per SYSTEM_UPDATE_PROMPT_28.md,
// too tight a threshold is what made the earlier left-click-drag attempt
// feel jittery: ordinary hand tremor during a deliberate click can easily
// exceed a few pixels, and a real drag moves far more than 9px almost
// immediately regardless, so this doesn't make photo-clicking any less
// precise.
const DRAG_CLICK_THRESHOLD = 9;
const TILT_MAX_DEG = 7;

export function WorldCanvas({
  onFocusItem,
}: {
  onFocusItem: (sequenceIndex: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Pan: raw 1:1 drag tracking (no spring lag while actively dragging).
  // Wrapped to +/- half a tile so the transform never grows unbounded —
  // combined with the 3x3 tile-copy grid below, this is what makes the
  // pan feel infinite without ever needing to reset state.
  const panX = useMotionValue(0);
  const panY = useMotionValue(0);
  const wrappedX = useTransform(panX, (v) => mod(v + TILE_WIDTH / 2, TILE_WIDTH) - TILE_WIDTH / 2);
  const wrappedY = useTransform(panY, (v) => mod(v + TILE_HEIGHT / 2, TILE_HEIGHT) - TILE_HEIGHT / 2);

  // Tilt: smoothed reaction to cursor position relative to viewport center.
  const tiltX = useSpring(0, { stiffness: 120, damping: 20, mass: 0.6 });
  const tiltY = useSpring(0, { stiffness: 120, damping: 20, mass: 0.6 });

  // Single source of truth for "was this gesture a click or a drag",
  // shared by every button/input that can start one (SYSTEM_UPDATE_PROMPT_
  // 28.md's explicit requirement — two separate systems independently
  // guessing at this is exactly what caused the earlier bugs). Left
  // mouse, middle mouse, and touch all funnel through the same three
  // handlers below; `pressedSequenceIndex` remembers which photo (if any)
  // was under the pointer at the moment it went down, and `moved` is
  // decided exactly once, on pointer-up, by comparing against
  // DRAG_CLICK_THRESHOLD.
  const drag = useRef({
    active: false,
    pointerId: 0,
    button: -1,
    pointerType: "mouse" as string,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    moved: false,
    pressedSequenceIndex: null as number | null,
  });

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const isTouch = event.pointerType === "touch";
    const isLeftClick = event.pointerType === "mouse" && event.button === 0;
    const isMiddleClick = event.pointerType === "mouse" && event.button === 1;
    if (!isTouch && !isLeftClick && !isMiddleClick) return;

    // Suppresses the browser's native text/image-selection highlight
    // (left button) and the middle-click autoscroll icon — both are
    // default *mousedown* behaviors, and preventing them here does not
    // stop the pointer-up/click handling below, which this component
    // owns entirely itself now.
    if (isLeftClick || isMiddleClick) event.preventDefault();

    const pressedButton = (event.target as HTMLElement)?.closest<HTMLElement>("[data-sequence-index]");
    const pressedSequenceIndex = pressedButton ? Number(pressedButton.dataset.sequenceIndex) : null;

    drag.current = {
      active: true,
      pointerId: event.pointerId,
      button: event.button,
      pointerType: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      startPanX: panX.get(),
      startPanY: panY.get(),
      moved: false,
      pressedSequenceIndex,
    };
    // Captured immediately (not deferred) — with click-vs-drag now decided
    // entirely by this component's own pointer-up handler rather than by
    // whether a native "click" event happens to still reach the pressed
    // element, there's no longer a reason to delay capture, and capturing
    // right away means a fast flick is never at risk of losing events by
    // slipping outside the container before the threshold check runs.
    containerRef.current?.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const fx = (event.clientX - rect.left) / rect.width - 0.5;
      const fy = (event.clientY - rect.top) / rect.height - 0.5;
      tiltY.set(fx * TILT_MAX_DEG * 2);
      tiltX.set(-fy * TILT_MAX_DEG * 2);
    }

    if (!drag.current.active) return;
    const dx = event.clientX - drag.current.startX;
    const dy = event.clientY - drag.current.startY;
    if (!drag.current.moved && Math.hypot(dx, dy) > DRAG_CLICK_THRESHOLD) {
      drag.current.moved = true;
    }
    panX.set(drag.current.startPanX + dx);
    panY.set(drag.current.startPanY + dy);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const { active, moved, pressedSequenceIndex, button, pointerType } = drag.current;
    drag.current.active = false;
    containerRef.current?.releasePointerCapture(event.pointerId);
    if (!active) return;

    // The single branch point: crossed the threshold -> it was a drag,
    // panning already happened continuously in handlePointerMove above,
    // nothing more to do. Didn't cross it -> it was a click/tap; open
    // whatever photo (if any) was under the pointer when it went down.
    // Middle-click deliberately never opens a photo, even released
    // without moving — only left-click and touch do.
    const isOpenEligible = pointerType === "touch" || (pointerType === "mouse" && button === 0);
    if (!moved && isOpenEligible && pressedSequenceIndex !== null) {
      onFocusItem(pressedSequenceIndex);
    }
  }

  // Two-finger trackpad scroll pans the canvas — additive, and entirely
  // independent of the drag/click systems above (touches only panX/panY
  // directly, never `drag.current`). Deltas are applied the same way a
  // normal scrollable page would use them (content moves opposite the
  // swipe direction), matching how every other pannable-canvas app
  // (Figma, Google Maps, etc.) already treats trackpad panning — not the
  // "grab and drag" convention middle-click-drag uses, which is a
  // different, equally valid gesture mental model.
  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    panX.set(panX.get() - event.deltaX);
    panY.set(panY.get() - event.deltaY);
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
      className="absolute inset-0 select-none overflow-hidden bg-void"
      style={{ perspective: 1600, touchAction: "none" }}
    >
      <motion.div
        className="absolute inset-0"
        style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: "preserve-3d" }}
      >
        {/* Grid layer: sized off the world's own tile dimensions (matching
            the 3x3 content-copy footprint below), not viewport units — a
            fixed "300vw/300vh" box only outsizes TILE_WIDTH/TILE_HEIGHT by
            coincidence, and silently falls short on whichever axis the
            world happens to be taller/wider than the viewport times 3,
            which is exactly what produced the vertical wrap gap. Sizing
            from TILE_WIDTH/TILE_HEIGHT keeps both axes symmetric and
            correct regardless of viewport size or aspect ratio. */}
        <motion.div
          className="pointer-events-none absolute"
          style={{
            left: "50%",
            top: "50%",
            marginLeft: -1.5 * TILE_WIDTH,
            marginTop: -1.5 * TILE_HEIGHT,
            width: 3 * TILE_WIDTH,
            height: 3 * TILE_HEIGHT,
            x: wrappedX,
            y: wrappedY,
          }}
        >
          <WireframeGrid />
        </motion.div>

        {/* Content layer: 3x3 copies of the full layout, wrapped pan makes
            the seam between copies invisible since they're identical. */}
        <motion.div
          className="absolute"
          style={{ left: "50%", top: "50%", x: wrappedX, y: wrappedY }}
        >
          {TILE_COPIES.flatMap((tileDX) =>
            TILE_COPIES.map((tileDY) => (
              <div
                key={`${tileDX}-${tileDY}`}
                className="absolute"
                style={{
                  left: tileDX * TILE_WIDTH - TILE_WIDTH / 2,
                  top: tileDY * TILE_HEIGHT - TILE_HEIGHT / 2,
                  width: TILE_WIDTH,
                  height: TILE_HEIGHT,
                }}
              >
                {/* No onClick here — see the unified pointer handler above
                    and PhotoTile's own doc comment. `sequenceIndex` is
                    just an identifying data attribute; opening the photo
                    is decided entirely by handlePointerUp. */}
                {WORLD_LAYOUT.map((item) => (
                  <PhotoTile
                    key={`p-${item.photo.id}`}
                    photo={item.photo}
                    x={item.x}
                    y={item.y}
                    sequenceIndex={item.sequenceIndex}
                  />
                ))}
                {WORLD_FILLERS.map((filler, i) => (
                  <PhotoTile
                    key={`f-${i}`}
                    photo={filler.photo}
                    x={filler.x}
                    y={filler.y}
                    sequenceIndex={filler.sourceSequenceIndex}
                  />
                ))}
              </div>
            ))
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
