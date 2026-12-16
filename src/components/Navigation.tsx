"use client";

import { motion } from "motion/react";
import { useLenis } from "lenis/react";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";
import { useI18n } from "@/i18n/I18nProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";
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
  const { t } = useI18n();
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

        <div className="flex items-center gap-2 justify-self-end">
          <LanguageSwitcher />
          <a
            href="#contact"
            onClick={scrollTo("contact")}
            className="group pointer-events-auto relative overflow-hidden rounded-full bg-lime px-[18px] py-[9px] text-[14px] text-ink shadow-[inset_0_0_0_1px_rgb(14_14_13/0.12)] transition-colors duration-300 hover:bg-tomato"
          >
            <span className="relative block transition-transform duration-500 ease-out group-hover:-translate-y-[150%]">
              {t.common.letsTalk}
            </span>
            <span
              aria-hidden
              className="absolute inset-0 flex translate-y-[150%] items-center justify-center transition-transform duration-500 ease-out group-hover:translate-y-0"
            >
              {t.common.letsTalk}
            </span>
          </a>
        </div>
      </div>
    </motion.header>
  );
}

/** Phantom-style floating pill navigation with a sliding active indicator. */
export function PillNav() {
  const { ready } = useIntro();
  const { t } = useI18n();
  const scrollTo = useScrollTo();
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = nav
      .map((id) => document.getElementById(id))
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
      aria-label={t.nav.aria}
      initial={{ opacity: 0, y: 24 }}
      animate={ready ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, ease: EASE, delay: 0.9 }}
      className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 z-50 max-w-[calc(100vw-1.5rem)] -translate-x-1/2 sm:bottom-6"
    >
      <ul className="flex items-stretch gap-0.5 rounded-full border border-white/10 bg-night/80 p-1 text-night-ink shadow-[0_16px_48px_-12px_rgb(0_0_0/0.55)] backdrop-blur-xl sm:gap-1 sm:p-1.5">
        {nav.map((id) => {
          const isActive = active === id;
          const isCta = id === "contact";
          return (
            <li key={id} className="relative">
              {isActive && (
                <motion.span
                  layoutId="pill-active"
                  className={`absolute inset-0 rounded-full ${isCta ? "bg-lime" : "bg-night-ink"}`}
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <a
                href={`#${id}`}
                onClick={scrollTo(id)}
                aria-current={isActive ? "true" : undefined}
                className={`relative flex h-10 items-center justify-center whitespace-nowrap rounded-full px-3.5 text-[13px] tracking-[0.01em] transition-colors duration-300 active:scale-95 min-[400px]:px-4 sm:h-12 sm:px-6 sm:text-[15px] ${
                  isActive ? "text-night" : isCta ? "bg-lime/15 text-lime hover:bg-lime/25" : "hover:bg-white/10"
                }`}
              >
                {t.nav[id]}
              </a>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
