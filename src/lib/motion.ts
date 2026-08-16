import type { Transition } from "framer-motion";

/**
 * One shared "material" for every soft/liquid/dynamic transition in the
 * system (home split-panel, deck cards, list spotlight) so they all feel
 * like the same physical surface responding at the same rate.
 */
export const fluidSpring: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 32,
  mass: 0.9,
};

export const softSpring: Transition = {
  type: "spring",
  stiffness: 180,
  damping: 26,
  mass: 1,
};

export const fluidEase = [0.22, 1, 0.36, 1] as const;
export const softEase = [0.16, 1, 0.3, 1] as const;

export const menuTransition: Transition = {
  duration: 0.32,
  ease: fluidEase,
};

/**
 * Shared reference size for the section deck's five squares. Sized larger
 * than a typical album-card deck since the center square now has to fit an
 * entire release list (up to 23 titles) legibly inside its own bounds.
 * Near/far squares are pure ratios of this (see SectionDeck's SLOT_STYLE),
 * so scaling this one value scales the whole composition together.
 */
export const DECK_CARD_SIZE = "min(78vh, 66vw, 680px)";
