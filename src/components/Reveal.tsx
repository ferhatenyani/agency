"use client";

import { motion, type Variants } from "motion/react";
import { useIntro } from "./Providers";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Detroit-style line reveal: each line slides up from behind a mask.
 * `onLoad` plays once the intro loader is done; otherwise plays when scrolled into view.
 */
export function RevealLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.09,
  onLoad = false,
  as = "div",
}: {
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  onLoad?: boolean;
  as?: "div" | "h1" | "h2" | "h3" | "p";
}) {
  const { ready } = useIntro();
  const MotionTag = motion[as];

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
  const line: Variants = {
    hidden: { y: "110%" },
    show: { y: "0%", transition: { duration: 1.05, ease: EASE } },
  };

  const trigger = onLoad
    ? { animate: ready ? "show" : "hidden" }
    : { whileInView: "show", viewport: { once: true, margin: "0px 0px -12% 0px" } };

  return (
    <MotionTag className={className} variants={container} initial="hidden" {...trigger}>
      {lines.map((content, i) => (
        <span key={i} className="line-mask">
          <motion.span className={`block ${lineClassName ?? ""}`} variants={line}>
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
  const { ready } = useIntro();
  const hidden = { opacity: 0, y };
  const shown = { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE, delay } };

  if (onLoad) {
    return (
      <motion.div className={className} style={style} initial={hidden} animate={ready ? shown : hidden}>
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div
      className={className}
      style={style}
      initial={hidden}
      whileInView={shown}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
    >
      {children}
    </motion.div>
  );
}
