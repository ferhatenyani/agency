"use client";

import { MotionConfig } from "motion/react";
import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { I18nProvider } from "@/i18n/I18nProvider";
import { PageTransitionProvider } from "./PageTransition";
import { readScrollStore, SCROLL_STORE } from "./scrollStore";

type IntroState = {
  /** true once the loader has finished and the page may play its entrance */
  ready: boolean;
  finishIntro: () => void;
};

const IntroContext = createContext<IntroState>({ ready: true, finishIntro: () => {} });

export function useIntro() {
  return useContext(IntroContext);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const finishIntro = useCallback(() => setReady(true), []);

  return (
    <I18nProvider>
      <IntroContext.Provider value={{ ready, finishIntro }}>
        <MotionConfig reducedMotion="user">
          <ReactLenis root options={{ lerp: 0.1, wheelMultiplier: 1 }}>
            <ScrollReset />
            <PageTransitionProvider>{children}</PageTransitionProvider>
          </ReactLenis>
        </MotionConfig>
      </IntroContext.Provider>
    </I18nProvider>
  );
}


/**
 * Lenis keeps its own scroll position, so we manage it ourselves:
 * - a new page (link click) starts at the top, or at its #hash;
 * - back/forward restores the exact position that entry was left at, so
 *   returning from a service page lands on the section you came from.
 * Positions are remembered per path in sessionStorage.
 */
function ScrollReset() {
  const pathname = usePathname();
  const lenis = useLenis();
  const isPop = useRef(false);

  useEffect(() => {
    history.scrollRestoration = "manual";
    const onPop = () => {
      isPop.current = true;
    };
    let t: number | undefined;
    const onScroll = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        // location changes before React renders the new page; skip the
        // clamped scroll events that happen in between.
        const store = readScrollStore();
        store[window.location.pathname] = window.scrollY;
        sessionStorage.setItem(SCROLL_STORE, JSON.stringify(store));
      }, 80);
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (!lenis) return;
    const saved = isPop.current ? readScrollStore()[window.location.pathname] : undefined;
    isPop.current = false;
    const hash = window.location.hash;
    let frame = 0;
    let tries = 0;

    const apply = () => {
      lenis.resize(); // the new page has a new height
      if (saved !== undefined) {
        lenis.scrollTo(saved, { immediate: true, force: true });
        // the page may still be growing (images, streamed content): retry briefly
        if (Math.abs(window.scrollY - saved) > 2 && tries++ < 30) frame = requestAnimationFrame(apply);
        return;
      }
      const target = hash ? document.querySelector(hash) : null;
      lenis.scrollTo(target instanceof HTMLElement ? target : 0, { immediate: true, force: true });
    };
    frame = requestAnimationFrame(apply);
    return () => cancelAnimationFrame(frame);
  }, [pathname, lenis]);

  return null;
}
