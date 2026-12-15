"use client";

import { MotionConfig } from "motion/react";
import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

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
    <IntroContext.Provider value={{ ready, finishIntro }}>
      <MotionConfig reducedMotion="user">
        <ReactLenis root options={{ lerp: 0.1, wheelMultiplier: 1 }}>
          <ScrollReset />
          {children}
        </ReactLenis>
      </MotionConfig>
    </IntroContext.Provider>
  );
}

/**
 * Lenis keeps its own scroll position, so a client navigation would land where
 * the last page was. Every new page starts at the top, or at its #hash.
 */
function ScrollReset() {
  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const hash = window.location.hash;
    const id = requestAnimationFrame(() => {
      const target = hash ? document.querySelector(hash) : null;
      lenis.resize(); // the new page has a new height
      lenis.scrollTo(target instanceof HTMLElement ? target : 0, { immediate: true, force: true });
    });
    return () => cancelAnimationFrame(id);
  }, [pathname, lenis]);

  return null;
}
