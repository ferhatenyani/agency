"use client";

import { MotionConfig } from "motion/react";
import { ReactLenis } from "lenis/react";
import { createContext, useCallback, useContext, useState } from "react";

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
          {children}
        </ReactLenis>
      </MotionConfig>
    </IntroContext.Provider>
  );
}
