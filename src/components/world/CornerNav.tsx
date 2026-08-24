"use client";

import { useRouter } from "next/navigation";
import { DEFAULT_DECK_SLUG } from "@/lib/sections";

/**
 * The Bio/Gallery/Projects/Contact corner nav, shared across every page it
 * appears on — Gallery, Bio, Contact, and (as of SYSTEM_UPDATE_PROMPT_25.md)
 * each deck section's own list page. It deliberately does NOT appear on the
 * name-intro animation (not a real page) or on individual track/player
 * pages within the deck (same exclusion the hamburger menu already has
 * there, to keep focus on the music).
 *
 * Brightness alone (no color) carries the hierarchy: Bio/Gallery dimmest,
 * Contact brighter, Projects full white and slightly bolder as the primary
 * call to action.
 */
export function CornerNav() {
  const router = useRouter();

  return (
    <div className="fixed top-7 right-6 z-40 flex items-center gap-8 font-display tracking-wide">
      <button
        type="button"
        onClick={() => router.push("/?screen=gallery")}
        className="text-base font-medium text-metal-500 transition-colors duration-200 hover:text-metal-300"
      >
        Gallery
      </button>
      <button
        type="button"
        onClick={() => router.push("/?screen=bio")}
        className="text-base font-medium text-metal-500 transition-colors duration-200 hover:text-metal-300"
      >
        Bio
      </button>
      <button
        type="button"
        onClick={() => router.push(`/${DEFAULT_DECK_SLUG}`)}
        className="text-lg font-semibold text-white transition-transform duration-200 hover:scale-[1.04]"
      >
        Projects
      </button>
      <button
        type="button"
        onClick={() => router.push("/contact")}
        className="text-base font-medium text-metal-100 transition-colors duration-200 hover:text-white"
      >
        Contact
      </button>
    </div>
  );
}
