"use client";

import { useCallback, useEffect, useState } from "react";
import { HamburgerMenu } from "@/components/HamburgerMenu";
import { SectionDeck } from "@/components/SectionDeck";
import { PersonaSectionContent } from "@/components/PersonaSectionContent";
import { PageFade } from "@/components/PageFade";
import { SECTION_LABEL, SECTION_ORDER, type SectionSlug } from "@/lib/sections";

export function SectionDeckView({ initialSlug }: { initialSlug: SectionSlug }) {
  const [activeIndex, setActiveIndex] = useState(() =>
    SECTION_ORDER.indexOf(initialSlug)
  );
  const activeSlug = SECTION_ORDER[activeIndex];

  // Deck navigation stays local + history.pushState (no router.push) so this
  // component never unmounts while cycling through sections — that's what
  // keeps the re-centering animation continuous instead of a hard page cut.
  const navigate = useCallback((newIndex: number) => {
    setActiveIndex(newIndex);
    window.history.pushState(null, "", `/${SECTION_ORDER[newIndex]}`);
  }, []);

  useEffect(() => {
    function handlePopState() {
      const slug = window.location.pathname.split("/").filter(Boolean)[0];
      const idx = SECTION_ORDER.indexOf(slug as SectionSlug);
      if (idx !== -1) setActiveIndex(idx);
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const centerContent = <PersonaSectionContent persona={activeSlug} />;

  return (
    <PageFade>
      <div className="relative flex h-dvh w-dvw flex-col items-center justify-center overflow-hidden bg-void">
        <HamburgerMenu />
        <div className="pointer-events-none fixed top-7 right-6 z-40 select-none font-mono text-xs tracking-[0.3em] text-metal-700">
          {SECTION_LABEL[activeSlug].toUpperCase()}
        </div>
        <SectionDeck
          activeIndex={activeIndex}
          onSelect={navigate}
          centerContent={centerContent}
        />
      </div>
    </PageFade>
  );
}
