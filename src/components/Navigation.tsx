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

/** Top bar: wordmark, studio clock, "Let's talk" pill. Inverts over dark sections. */
export function TopBar() {
  const { ready } = useIntro();
  const scrollTo = useScrollTo();

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={ready ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, ease: EASE, delay: 0.5 }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 text-white mix-blend-difference"
    >
      <div className="wrap grid grid-cols-[1fr_auto] items-center gap-6 py-4 md:grid-cols-3">
        <a
          href="#top"
          onClick={scrollTo("top")}
          className="pointer-events-auto justify-self-start text-[17px] font-medium tracking-[-0.01em]"
        >
          {site.name}
          <sup className="ml-px text-[10px]">®</sup>
        </a>

        <LocalTime className="meta hidden justify-self-center font-mono md:block" />

        <a
          href="#contact"
          onClick={scrollTo("contact")}
          className="group pointer-events-auto relative justify-self-end overflow-hidden rounded-full bg-white px-[18px] py-[9px] text-[14px] text-black"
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
      className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 sm:bottom-5"
    >
      <ul className="flex items-center gap-0.5 rounded-full border border-white/10 bg-night/75 p-1 text-[14px] text-night-ink shadow-[0_12px_40px_-12px_rgb(0_0_0/0.5)] backdrop-blur-xl">
        {nav.map((item) => {
          const isActive = active === item.id;
          return (
            <li key={item.id} className="relative">
              {isActive && (
                <motion.span
                  layoutId="pill-active"
                  className="absolute inset-0 rounded-full bg-night-ink"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <a
                href={`#${item.id}`}
                onClick={scrollTo(item.id)}
                aria-current={isActive ? "true" : undefined}
                className={`relative block rounded-full px-4 py-2 transition-colors duration-300 ${
                  isActive ? "text-night" : "hover:bg-white/10"
                }`}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
