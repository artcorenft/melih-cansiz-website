"use client";

import { useEffect, useRef, useState } from "react";

const CURSOR_SIZE = 72;

/**
 * PLACEHOLDER graphics — real hand PNGs (transparent background) are being
 * produced separately and will replace these two icons directly once
 * delivered (expected under something like `homepage_cursor/`). Everything
 * else here — tracking, press-state swapping — is the real mechanism.
 */
function OpenHandPlaceholder() {
  return (
    <svg width={CURSOR_SIZE} height={CURSOR_SIZE} viewBox="0 0 64 64" fill="none">
      <g stroke="rgba(244,244,242,0.95)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 34V16a4 4 0 0 1 8 0v14" fill="rgba(20,20,24,0.55)" />
        <path d="M30 32V12a4 4 0 0 1 8 0v20" fill="rgba(20,20,24,0.55)" />
        <path d="M38 32V15a4 4 0 0 1 8 0v19" fill="rgba(20,20,24,0.55)" />
        <path d="M46 34v-8a3.5 3.5 0 0 1 7 0v14c0 8-6 16-15 16h-6c-6 0-9-2-13-7l-8-10c-2-2.5-1-6 2-7 2-1 4-.5 6 1.5l3 3" fill="rgba(20,20,24,0.55)" />
      </g>
    </svg>
  );
}

function ClosedHandPlaceholder() {
  return (
    <svg width={CURSOR_SIZE} height={CURSOR_SIZE} viewBox="0 0 64 64" fill="none">
      <g stroke="rgba(244,244,242,0.95)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="20" y="24" width="30" height="24" rx="10" fill="rgba(20,20,24,0.6)" />
        <path d="M26 26v-8a3 3 0 0 1 6 0v6M35 24v-9a3 3 0 0 1 6 0v9M44 26v-6a3 3 0 0 1 6 0v8" />
      </g>
    </svg>
  );
}

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function handleMove(event: PointerEvent) {
      if (!visible) setVisible(true);
      const el = cursorRef.current;
      if (!el) return;
      // Direct style write (not React state) so the cursor tracks the
      // pointer every frame without triggering a re-render per move.
      el.style.transform = `translate3d(${event.clientX - CURSOR_SIZE / 2}px, ${
        event.clientY - CURSOR_SIZE / 2
      }px, 0)`;
    }
    function handleDown() {
      setPressed(true);
    }
    function handleUp() {
      setPressed(false);
    }

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: CURSOR_SIZE,
        height: CURSOR_SIZE,
        zIndex: 200,
        pointerEvents: "none",
        opacity: visible ? 1 : 0,
        willChange: "transform",
      }}
    >
      {pressed ? <ClosedHandPlaceholder /> : <OpenHandPlaceholder />}
    </div>
  );
}
