"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { motion, useSpring, type MotionValue, type TargetAndTransition, type Transition } from "framer-motion";

const RADIUS = 90;
const MAX_DISPLACEMENT = 7;
const WORD_SPRING = { stiffness: 220, damping: 22, mass: 0.4 };

type WordEntry = {
  paragraphIndex: number;
  el: HTMLSpanElement;
  x: MotionValue<number>;
  y: MotionValue<number>;
  cx: number;
  cy: number;
};

type ParagraphBounds = { index: number; top: number; bottom: number; left: number; right: number };

const FieldContext = createContext<{
  registerWord: (entry: Omit<WordEntry, "cx" | "cy">) => () => void;
  registerParagraph: (index: number, el: HTMLElement) => () => void;
} | null>(null);

const ParagraphIndexContext = createContext(0);

/**
 * Wraps the whole biography text block. Tracks every word's rest position
 * plus each paragraph's bounding box; on pointer move it first checks
 * which paragraph(s) the cursor is actually near (a handful of cheap rect
 * comparisons) and only then walks that paragraph's words for the real
 * displacement math — a mouse move over paragraph 3 never touches the
 * other five, which is what keeps this cheap with 6 full paragraphs on
 * screen at once.
 */
export function MagneticTextField({ lang, children }: { lang: string; children: ReactNode }) {
  const words = useRef<WordEntry[]>([]);
  const paragraphs = useRef<ParagraphBounds[]>([]);
  const paragraphEls = useRef<Map<number, HTMLElement>>(new Map());

  const remeasure = useCallback(() => {
    for (const entry of words.current) {
      const rect = entry.el.getBoundingClientRect();
      entry.cx = rect.left + rect.width / 2;
      entry.cy = rect.top + rect.height / 2;
    }
    paragraphs.current = Array.from(paragraphEls.current.entries()).map(([index, el]) => {
      const rect = el.getBoundingClientRect();
      return {
        index,
        top: rect.top - RADIUS,
        bottom: rect.bottom + RADIUS,
        left: rect.left - RADIUS,
        right: rect.right + RADIUS,
      };
    });
  }, []);

  const registerWord = useCallback((entry: Omit<WordEntry, "cx" | "cy">) => {
    const full: WordEntry = { ...entry, cx: 0, cy: 0 };
    words.current.push(full);
    return () => {
      words.current = words.current.filter((w) => w !== full);
    };
  }, []);

  const registerParagraph = useCallback((index: number, el: HTMLElement) => {
    paragraphEls.current.set(index, el);
    return () => {
      paragraphEls.current.delete(index);
    };
  }, []);

  useEffect(() => {
    // Paragraphs stagger in over ~1s; re-measure once they've settled into
    // their resting position, not mid-entrance-animation.
    const t = window.setTimeout(remeasure, 1600);
    window.addEventListener("resize", remeasure);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", remeasure);
    };
  }, [remeasure]);

  useEffect(() => {
    // Switching EN/TR swaps every word's text and position outright.
    const t = window.setTimeout(remeasure, 50);
    return () => window.clearTimeout(t);
  }, [lang, remeasure]);

  function resetAll() {
    for (const entry of words.current) {
      entry.x.set(0);
      entry.y.set(0);
    }
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const { clientX, clientY } = event;
    const nearby = new Set<number>();
    for (const p of paragraphs.current) {
      if (clientX >= p.left && clientX <= p.right && clientY >= p.top && clientY <= p.bottom) {
        nearby.add(p.index);
      }
    }
    if (nearby.size === 0) {
      resetAll();
      return;
    }
    for (const entry of words.current) {
      if (!nearby.has(entry.paragraphIndex)) continue;
      const dx = entry.cx - clientX;
      const dy = entry.cy - clientY;
      const distSq = dx * dx + dy * dy;
      // Below ~1px the direction vector (dx, dy) is too close to (0, 0) to
      // normalize meaningfully — magnitude would still be near-max but with
      // no defined direction to push in, so just leave it at rest rather
      // than risk a degenerate divide.
      if (distSq > RADIUS * RADIUS || distSq < 1) {
        entry.x.set(0);
        entry.y.set(0);
        continue;
      }
      const dist = Math.sqrt(distSq);
      const strength = 1 - dist / RADIUS;
      const eased = strength * strength;
      const push = eased * MAX_DISPLACEMENT;
      entry.x.set((dx / dist) * push);
      entry.y.set((dy / dist) * push);
    }
  }

  return (
    <FieldContext.Provider value={{ registerWord, registerParagraph }}>
      <div onPointerMove={handlePointerMove} onPointerLeave={resetAll}>
        {children}
      </div>
    </FieldContext.Provider>
  );
}

export function MagneticParagraph({
  index,
  children,
  className,
  style,
  initial,
  animate,
  transition,
}: {
  index: number;
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  initial?: TargetAndTransition;
  animate?: TargetAndTransition;
  transition?: Transition;
}) {
  const field = useContext(FieldContext);
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!field || !ref.current) return;
    return field.registerParagraph(index, ref.current);
  }, [field, index]);

  return (
    <ParagraphIndexContext.Provider value={index}>
      <motion.p
        ref={ref}
        className={className}
        style={style}
        initial={initial}
        animate={animate}
        transition={transition}
      >
        {children}
      </motion.p>
    </ParagraphIndexContext.Provider>
  );
}

/** Splits `text` on spaces and wraps each word (with its trailing space)
 * in its own independently-springing span, tagged with the enclosing
 * paragraph's index for the proximity culling above. */
export function MagneticWords({ text, className }: { text: string; className?: string }) {
  const paragraphIndex = useContext(ParagraphIndexContext);
  const parts = text.split(/(\s+)/).filter((p) => p.length > 0);
  return (
    <>
      {parts.map((part, i) =>
        part.trim() === "" ? (
          part
        ) : (
          <MagneticWord key={i} paragraphIndex={paragraphIndex} className={className}>
            {part}
          </MagneticWord>
        )
      )}
    </>
  );
}

function MagneticWord({
  paragraphIndex,
  className,
  children,
}: {
  paragraphIndex: number;
  className?: string;
  children: string;
}) {
  const field = useContext(FieldContext);
  const ref = useRef<HTMLSpanElement>(null);
  const x = useSpring(0, WORD_SPRING);
  const y = useSpring(0, WORD_SPRING);

  useEffect(() => {
    if (!field || !ref.current) return;
    return field.registerWord({ paragraphIndex, el: ref.current, x, y });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [field, paragraphIndex]);

  return (
    <motion.span ref={ref} className={className} style={{ x, y, display: "inline-block" }}>
      {children}
    </motion.span>
  );
}
