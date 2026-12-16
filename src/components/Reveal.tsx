"use client";

import { motion, useInView, type Variants } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useCovered } from "./PageTransition";
import { useIntro } from "./Providers";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Whether an entrance may play: after the intro loader (`onLoad`) or once
 * scrolled into view, and never while the page-transition sheet hides it.
 */
type Margin = NonNullable<Parameters<typeof useInView>[1]>["margin"];

function useShow(ref: React.RefObject<Element | null>, onLoad: boolean, margin: Margin) {
  const { ready } = useIntro();
  const covered = useCovered();
  const inView = useInView(ref, { margin });
  const [shown, setShown] = useState(false);
  const [live, setLive] = useState(true);

  // Next keeps a page you left mounted (hidden) so back/forward can restore it,
  // which would keep its entrances "already played". Hiding a page runs this
  // cleanup, resetting it to the masked position so every visit plays again.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-arm when the page is shown again
    setLive(true);
    return () => {
      setLive(false);
      setShown(false);
    };
  }, []);

  const show = live && (shown || (!covered && (onLoad ? ready : inView)));
  // Latch: once revealed, stay revealed while the page is visible (e.g. when scrolling away).
  if (show && !shown) setShown(true);
  return show;
}

/**
 * Detroit-style line reveal: each line slides up from behind a mask.
 * `skew` leans the lines as they rise and straightens them as they land.
 * `onLoad` plays once the intro loader is done; otherwise plays when scrolled into view.
 */
export function RevealLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.09,
  skew = 0,
  onLoad = false,
  as = "div",
}: {
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  skew?: number;
  onLoad?: boolean;
  as?: "div" | "h1" | "h2" | "h3" | "p";
}) {
  const ref = useRef<HTMLElement>(null);
  const show = useShow(ref, onLoad, "0px 0px -12% 0px");
  const MotionTag = motion[as];

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
  const line: Variants = {
    hidden: { y: "110%", skewX: -skew, transition: { duration: 0 } },
    show: { y: "0%", skewX: 0, transition: { duration: 1.05, ease: EASE } },
  };

  return (
    <MotionTag
      ref={ref as never}
      className={className}
      variants={container}
      initial="hidden"
      animate={show ? "show" : "hidden"}
    >
      {lines.map((content, i) => (
        <span key={i} className="line-mask">
          <motion.span className={`block origin-bottom-left ${lineClassName ?? ""}`} variants={line}>
            {content}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
}

/** Soft fade-up for supporting copy, meta and cards. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  onLoad = false,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  y?: number;
  onLoad?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const show = useShow(ref, onLoad, "0px 0px -10% 0px");
  const hidden = { opacity: 0, y, transition: { duration: 0 } };
  const shown = { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE, delay } };

  return (
    <motion.div ref={ref} className={className} style={style} initial={hidden} animate={show ? shown : hidden}>
      {children}
    </motion.div>
  );
}
