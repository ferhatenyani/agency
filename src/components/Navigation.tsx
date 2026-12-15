"use client";

import { motion } from "motion/react";
import { useLenis } from "lenis/react";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";
import { LocalTime } from "./LocalTime";
import { useIntro } from "./Providers";

const EASE = [0.22, 1, 0.36, 1] as const;

function useScrollTo() {
  const lenis = useLenis();
  return (id: string) => (e: React.MouseEvent) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView({ behavior: "smooth" });
    history.replaceState(null, "", `#${id}`);
  };
}

/**
 * Top bar: wordmark, studio clock, "Let's talk" pill. Solid pills (no blend
 * mode) so it reads the same over paper, night and the coloured pixels.
 */
export function TopBar() {
  const { ready } = useIntro();
  const scrollTo = useScrollTo();
  const pill = "rounded-full border border-line bg-paper/85 text-ink backdrop-blur-md";

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={ready ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, ease: EASE, delay: 0.5 }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50"
    >
      <div className="wrap grid grid-cols-[1fr_auto] items-center gap-6 py-3 md:grid-cols-3">
        <a
          href="#top"
          onClick={scrollTo("top")}
          className={`pointer-events-auto justify-self-start px-4 py-[7px] text-[17px] font-medium tracking-[-0.01em] ${pill}`}
        >
          {site.name}
          <sup className="ml-px text-[10px] text-tomato">®</sup>
        </a>

        <LocalTime className={`meta hidden justify-self-center px-3 py-1.5 font-mono md:block ${pill}`} />

        <a
          href="#contact"
          onClick={scrollTo("contact")}
          className="group pointer-events-auto relative justify-self-end overflow-hidden rounded-full bg-lime px-[18px] py-[9px] text-[14px] text-ink shadow-[inset_0_0_0_1px_rgb(14_14_13/0.12)] transition-colors duration-300 hover:bg-tomato"
        >
          <span className="relative block transition-transform duration-500 ease-out group-hover:-translate-y-[150%]">
            Let&apos;s talk
          </span>
          <span
            aria-hidden
            className="absolute inset-0 flex translate-y-[150%] items-center justify-center transition-transform duration-500 ease-out group-hover:translate-y-0"
          >
            Let&apos;s talk
          </span>
        </a>
      </div>
    </motion.header>
  );
}

/** Phantom-style floating pill navigation with a sliding active indicator. */
export function PillNav() {
  const { ready } = useIntro();
  const scrollTo = useScrollTo();
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = nav
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => !!el);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      // A thin band across the middle of the viewport decides the active section.
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));

    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.5) setActive(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <motion.nav
      aria-label="Primary"
      initial={{ opacity: 0, y: 24 }}
      animate={ready ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, ease: EASE, delay: 0.9 }}
      className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-50 sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:-translate-x-1/2"
    >
      <ul className="grid grid-cols-4 items-stretch gap-1 rounded-[22px] border border-white/10 bg-night/80 p-1.5 text-night-ink shadow-[0_16px_48px_-12px_rgb(0_0_0/0.55)] backdrop-blur-xl sm:flex sm:rounded-full">
        {nav.map((item) => {
          const isActive = active === item.id;
          const isCta = item.id === "contact";
          return (
            <li key={item.id} className="relative">
              {isActive && (
                <motion.span
                  layoutId="pill-active"
                  className={`absolute inset-0 rounded-[16px] sm:rounded-full ${isCta ? "bg-lime" : "bg-night-ink"}`}
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <a
                href={`#${item.id}`}
                onClick={scrollTo(item.id)}
                aria-current={isActive ? "true" : undefined}
                className={`relative flex h-14 flex-col items-center justify-center gap-1 rounded-[16px] text-[11px] font-medium tracking-[0.01em] transition-colors duration-300 active:scale-95 sm:h-12 sm:flex-row sm:gap-2 sm:rounded-full sm:px-6 sm:text-[15px] sm:font-normal ${
                  isActive ? "text-night" : isCta ? "bg-lime/15 text-lime hover:bg-lime/25" : "hover:bg-white/10"
                }`}
              >
                <NavIcon id={item.id} />
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}

/** Tiny pixel glyphs, drawn on a 5x5 grid to echo the pixel field. */
const ICONS: Record<string, string[]> = {
  services: ["11011", "11011", "00000", "11011", "11011"],
  work: ["11100", "11100", "11111", "00111", "00111"],
  process: ["10000", "11000", "11100", "11110", "11111"],
  contact: ["11111", "10001", "11011", "10101", "11111"],
};

function NavIcon({ id }: { id: string }) {
  const rows = ICONS[id];
  if (!rows) return null;
  return (
    <svg width="15" height="15" viewBox="0 0 5 5" aria-hidden className="shrink-0 sm:hidden" shapeRendering="crispEdges">
      {rows.flatMap((row, y) =>
        [...row].map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="0.86" height="0.86" fill="currentColor" /> : null)),
      )}
    </svg>
  );
}
