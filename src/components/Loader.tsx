"use client";

import { AnimatePresence, animate, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { services, site } from "@/content/site";
import { useI18n } from "@/i18n/I18nProvider";
import { LocalTime } from "./LocalTime";
import { useIntro } from "./Providers";

const SEEN_KEY = "intro-seen";
const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Dverso-style loading screen: grid backdrop, pixel counter, mono metadata.
 * Plays once per browser session; later visits get a quick fade.
 * Lifts away like a curtain so the hero lines reveal underneath it.
 */
export function Loader() {
  const { ready, finishIntro } = useIntro();
  const { t } = useI18n();
  const lenis = useLenis();
  const router = useRouter();
  // Returning to the home page from another page: the intro already ran in this
  // tab, so the loader never mounts (no flash of the counter over the hero).
  const [returning] = useState(ready);
  const [visible, setVisible] = useState(!returning);
  const [fast, setFast] = useState(false);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // Keep the page from scrolling under the loader.
  useEffect(() => {
    if (!lenis) return;
    if (visible) {
      lenis.stop();
      return;
    }
    lenis.start();
    // arriving from another page on /#section: go there once the page can scroll
    const target = window.location.hash && document.querySelector(window.location.hash);
    if (target instanceof HTMLElement) {
      lenis.resize();
      lenis.scrollTo(target, { immediate: true });
    }
  }, [lenis, visible]);

  // Warm everything the services need while the counter runs: route code and
  // payload and the film stills (the hover loops buffer themselves, see Services).
  useEffect(() => {
    const warm = () => {
      const phone = window.matchMedia("(max-width: 767px)").matches;
      for (const s of services) {
        router.prefetch(`/services/${s.slug}`, { kind: "full" });
        new Image().src = `/services/${s.slug}${phone ? "-mobile" : ""}.jpg`;
      }
    };
    const id = window.setTimeout(warm, 300); // let the first paint go first
    return () => window.clearTimeout(id);
  }, [router]);

  useEffect(() => {
    if (returning) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = window.sessionStorage.getItem(SEEN_KEY) === "1";

    const done = () => {
      window.sessionStorage.setItem(SEEN_KEY, "1");
      finishIntro();
      setVisible(false);
    };

    if (reduce) {
      const t = window.setTimeout(() => {
        setFast(true);
        done();
      }, 150);
      return () => window.clearTimeout(t);
    }

    const controls = animate(0, 100, {
      // Repeat loads (reload, assets cached) run the same counter, just quicker.
      duration: seen ? 1.1 : 1.9,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => {
        const n = Math.round(v);
        if (counterRef.current) counterRef.current.textContent = String(n).padStart(3, "0");
        if (barRef.current) barRef.current.style.transform = `scaleX(${v / 100})`;
      },
      onComplete: () => {
        window.setTimeout(done, seen ? 120 : 220);
      },
    });
    return () => controls.stop();
  }, [finishIntro, returning]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          role="status"
          aria-live="polite"
          aria-label={t.loader.aria}
          className="loader-grid fixed inset-0 z-[100] flex flex-col justify-between bg-paper text-ink"
          exit={fast ? { opacity: 0, transition: { duration: 0.3 } } : { y: "-100%", transition: { duration: 1.05, ease: EASE } }}
        >
          <div className="wrap flex items-start justify-between pt-5 font-mono text-[12px] uppercase tracking-[0.04em]">
            <div>
              <div>
                {site.name}
                <span className="text-accent">®</span> {t.loader.studio}
              </div>
              <div className="text-mute">{t.site.tagline}</div>
            </div>
            <LocalTime className="text-end" />
          </div>

          <div className="wrap flex items-end justify-center">
            <span className="flex items-start font-pixel leading-none">
              <span ref={counterRef} className="tabular-nums text-[clamp(120px,24vw,360px)]">
                000
              </span>
              <span className="mt-[0.4em] text-[clamp(28px,4vw,56px)] text-accent">%</span>
            </span>
          </div>

          <div className="wrap pb-5">
            <div className="mb-4 h-px w-full bg-line">
              <div ref={barRef} className="h-px w-full origin-left scale-x-0 bg-ink" />
            </div>
            <div className="flex justify-between font-mono text-[12px] uppercase tracking-[0.04em]">
              <span>{t.loader.footer}</span>
              <span className="text-mute">
                {t.common.est} {site.founded}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
