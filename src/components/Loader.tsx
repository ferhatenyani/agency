"use client";

import { AnimatePresence, animate, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { services, site } from "@/content/site";
import { useI18n } from "@/i18n/I18nProvider";
import { LocalTime } from "./LocalTime";
import { preloadMedia, serviceMedia } from "./mediaStore";
import { useIntro } from "./Providers";

const SEEN_KEY = "intro-seen";
const EASE = [0.76, 0, 0.24, 1] as const;
const MAX_WAIT = 15000; // ms, let visitors in on very slow connections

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
  const rootRef = useRef<HTMLDivElement>(null);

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

  // Everything behind the loader is inert (no clicks, focus or find-in-page);
  // scrolling is locked in CSS (globals.css).
  useEffect(() => {
    const el = rootRef.current;
    if (!visible || !el?.parentElement) return;
    const others = [...el.parentElement.children].filter((c) => c !== el && !c.hasAttribute("inert"));
    others.forEach((c) => c.setAttribute("inert", ""));
    return () => others.forEach((c) => c.removeAttribute("inert"));
  }, [visible]);

  // Service routes (code and payload) are prefetched alongside.
  useEffect(() => {
    for (const s of services) router.prefetch(`/services/${s.slug}`, { kind: "full" });
  }, [router]);

  /**
   * The counter is real: it shows the lower of a minimum-duration curve and the
   * bytes received for every service film, hover loop and still this screen will
   * use (see mediaStore). It reaches 100 only once they are all in memory, so
   * the services play instantly afterwards. A very slow connection is let in
   * after MAX_WAIT; the downloads carry on in the background.
   */
  useEffect(() => {
    if (returning) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
    let timed = reduce ? 1 : 0;
    let loaded = 0;
    let finished = false;
    let raf = 0;
    let shown = 0;

    const done = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      window.sessionStorage.setItem(SEEN_KEY, "1");
      if (reduce) setFast(true);
      finishIntro();
      setVisible(false);
    };

    // One frame loop paints the counter, easing towards the current target so
    // bursts of downloaded bytes don't make the digits jump.
    const paint = () => {
      const target = Math.min(timed, loaded);
      shown += (target - shown) * (target >= 1 ? 0.25 : 0.12);
      if (target >= 1 && shown > 0.995) shown = 1;
      if (counterRef.current) counterRef.current.textContent = String(Math.floor(shown * 100)).padStart(3, "0");
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown})`;
      if (shown >= 1) {
        window.setTimeout(done, seen ? 120 : 220);
        return;
      }
      raf = requestAnimationFrame(paint);
    };
    raf = requestAnimationFrame(paint);

    const curve = reduce
      ? null
      : animate(0, 1, {
          // Repeat loads (reload, assets cached) run the same counter, just quicker.
          duration: seen ? 1.1 : 1.9,
          ease: [0.65, 0, 0.35, 1],
          onUpdate: (v) => (timed = v),
        });

    preloadMedia(serviceMedia(services.map((s) => s.slug)), (p) => (loaded = p)).then(() => (loaded = 1));
    const bail = window.setTimeout(() => (loaded = 1), MAX_WAIT);

    return () => {
      curve?.stop();
      cancelAnimationFrame(raf);
      window.clearTimeout(bail);
    };
  }, [finishIntro, returning]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          ref={rootRef}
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
