"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { menuTransition } from "@/lib/motion";

const MENU_ITEMS = [
  { label: "Bio", href: "/?screen=bio" },
  { label: "Gallery", href: "/?screen=gallery" },
  { label: "Farabi", href: "/farabi" },
  { label: "OKKHIO", href: "/okkhio" },
  { label: "Collaboration", href: "/collaboration" },
  { label: "Mix & Mastering", href: "/mix-mastering" },
  { label: "Post Production", href: "/post-production" },
  { label: "DJ Performance", href: "/dj-performance" },
  { label: "Contact", href: "/contact" },
] as const;

export function HamburgerMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="fixed top-6 left-6 z-50">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        style={{ "--glass-radius": "9999px" } as CSSProperties}
        className="glass-surface group relative flex h-12 w-12 flex-col items-center justify-center gap-[5px] cursor-pointer"
      >
        <motion.span
          className="h-[1.5px] w-5 rounded-full bg-metal-100"
          animate={
            open ? { rotate: 45, y: 3.25 } : { rotate: 0, y: 0 }
          }
          transition={menuTransition}
        />
        <motion.span
          className="h-[1.5px] w-5 rounded-full bg-metal-100"
          animate={{ opacity: open ? 0 : 1 }}
          transition={menuTransition}
        />
        <motion.span
          className="h-[1.5px] w-5 rounded-full bg-metal-100"
          animate={
            open ? { rotate: -45, y: -3.25 } : { rotate: 0, y: 0 }
          }
          transition={menuTransition}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              tabIndex={-1}
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={menuTransition}
              className="fixed inset-0 z-40 cursor-default bg-transparent"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -8 }}
              transition={menuTransition}
              style={{ "--glass-radius": "20px" } as CSSProperties}
              className="glass-surface absolute top-16 left-0 z-50 min-w-[220px] origin-top-left overflow-hidden"
            >
              <nav className="flex flex-col py-2">
                {MENU_ITEMS.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      router.push(item.href);
                    }}
                    className="px-5 py-3 text-left font-display text-[15px] font-medium tracking-wide text-metal-300 transition-colors duration-200 hover:bg-white/[0.06] hover:text-metal-100 cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
