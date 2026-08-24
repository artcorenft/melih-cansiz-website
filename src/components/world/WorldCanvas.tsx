"use client";

import { Fragment, useRef } from "react";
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
import { DirectionPad } from "@/components/world/DirectionPad";

const TILE_COPIES = [-1, 0, 1];
const DRAG_CLICK_THRESHOLD = 6;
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

  const drag = useRef({
    active: false,
    pointerId: 0,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    moved: false,
  });

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    // Left-click is reserved purely for clicking (opening a photo, hitting
    // a button) — this handler does nothing at all for it, and never has
    // reason to: `drag.current` is exclusively the middle-click/touch pan
    // system's own bookkeeping now (see handleItemClick below, which reads
    // none of it). Panning is middle-mouse-button only on desktop; touch
    // has no equivalent to a middle click, so single-finger touch-drag
    // still pans as normal.
    const isTouch = event.pointerType === "touch";
    const isMiddleClick = event.pointerType === "mouse" && event.button === 1;
    if (!isTouch && !isMiddleClick) return;
    if (isMiddleClick) event.preventDefault(); // suppress the native middle-click autoscroll icon

    drag.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPanX: panX.get(),
      startPanY: panY.get(),
      moved: false,
    };
    // Pointer capture is deferred until a real drag is detected (see
    // handlePointerMove) — capturing eagerly here would retarget the
    // synthetic "click" event on pointerup to this container instead of
    // whatever button was actually pressed, silently breaking every
    // photo/paragraph click.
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
      containerRef.current?.setPointerCapture(drag.current.pointerId);
    }
    panX.set(drag.current.startPanX + dx);
    panY.set(drag.current.startPanY + dy);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    drag.current.active = false;
    containerRef.current?.releasePointerCapture(event.pointerId);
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

  // The DirectionPad fallback control only ever calls this — it has no
  // access to and no knowledge of `drag.current` or anything else here.
  function handleDPadPan(dx: number, dy: number) {
    panX.set(panX.get() + dx);
    panY.set(panY.get() + dy);
  }

  return (
    <Fragment>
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
                {/* Plain, unconditional click -> open. No distance/movement
                    threshold, no read of `drag.current` (that belongs
                    solely to the middle-click/touch pan system, entirely
                    separate now). A native click event already tolerates
                    ordinary human hand jitter between mousedown and
                    mouseup; a custom "was this actually a drag" check on
                    top of that was the real remaining bug
                    (SYSTEM_UPDATE_PROMPT_23.md) — a real click's few
                    pixels of natural movement could cross that threshold
                    and get silently misclassified as a drag, even though
                    a photo button can only ever be reached via left mouse
                    click or a tap, neither of which can pan the canvas
                    anymore. */}
                {WORLD_LAYOUT.map((item) => (
                  <PhotoTile
                    key={`p-${item.photo.id}`}
                    photo={item.photo}
                    x={item.x}
                    y={item.y}
                    onFocus={() => onFocusItem(item.sequenceIndex)}
                  />
                ))}
                {WORLD_FILLERS.map((filler, i) => (
                  <PhotoTile
                    key={`f-${i}`}
                    photo={filler.photo}
                    x={filler.x}
                    y={filler.y}
                    onFocus={() => onFocusItem(filler.sourceSequenceIndex)}
                  />
                ))}
              </div>
            ))
          )}
        </motion.div>
      </motion.div>
    </div>
    {/* Rendered outside the perspective-having container above (not
        nested inside it) — CSS `perspective` establishes a new containing
        block for `position: fixed` descendants, and this control must
        stay pinned to the true viewport corner, not tilt or shift with
        the canvas. */}
    <DirectionPad onPan={handleDPadPan} />
    </Fragment>
  );
}
