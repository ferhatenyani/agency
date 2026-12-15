"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

/**
 * Section hand-off: as the next section scrolls over this one, this one sinks
 * back (slower than the page, a little smaller, dimmer), so the next slides over it.
 * Scroll-linked, so it follows the wheel 1:1 and reverses for free.
 * The next sibling must sit above it (higher z-index) with an opaque background.
 */
export function Recede({
  children,
  z,
  className = "",
}: {
  children: React.ReactNode;
  z: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  // 0 when the bottom edge reaches the viewport bottom, 1 when it leaves the top
  const { scrollYProgress } = useScroll({ target: ref, offset: ["end end", "end start"] });
  // Nothing moves until the next section covers a third of the screen, so the
  // last lines stay readable; then a gentle sink (the page still wins the race).
  const y = useTransform(scrollYProgress, [0.3, 1], ["0vh", "16vh"]);
  const scale = useTransform(scrollYProgress, [0.3, 1], [1, 0.97]);
  const opacity = useTransform(scrollYProgress, [0.45, 1], [1, 0.4]);

  return (
    <motion.div
      ref={ref}
      className={`relative origin-bottom bg-paper ${className}`}
      style={still ? { zIndex: z } : { zIndex: z, y, scale, opacity }}
    >
      {children}
    </motion.div>
  );
}
