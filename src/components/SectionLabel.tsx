"use client";

import { motion, useReducedMotion } from "motion/react";
import { colors, type ColorKey } from "@/content/site";

// Critically damped spring (Apple: damping 1.0, response ~0.4): no overshoot.
const SPRING = { type: "spring", bounce: 0, duration: 0.6 } as const;

/**
 * Section caption: three signal pixels, a serif italic index and a plain label,
 * with a hairline that draws out to the right. Plays once when scrolled into view.
 */
export function SectionLabel({
  index,
  label,
  color,
  dark = false,
  className = "",
}: {
  index?: string;
  label: string;
  color: ColorKey;
  dark?: boolean;
  className?: string;
}) {
  const still = useReducedMotion();
  const hidden = still ? "show" : "hidden";

  return (
    <motion.div
      className={`flex items-center gap-3 ${className}`}
      initial={hidden}
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ staggerChildren: 0.06 }}
    >
      <span aria-hidden className="flex gap-[3px]">
        {[1, 0.6, 0.3].map((o, i) => (
          <motion.span
            key={i}
            className="block h-2 w-2"
            style={{ background: colors[color], opacity: o }}
            variants={{ hidden: { scale: 0 }, show: { scale: 1, transition: SPRING } }}
          />
        ))}
      </span>
      <motion.span
        className="flex items-baseline gap-2 whitespace-nowrap"
        variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0, transition: SPRING } }}
      >
        {index && <span className="font-serif text-[22px] leading-none italic">{index}</span>}
        <span className="text-[17px] leading-none font-light tracking-[-0.01em]">{label}</span>
      </motion.span>
      <motion.span
        aria-hidden
        className={`h-px flex-1 origin-left ${dark ? "bg-night-line" : "bg-line"}`}
        variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { ...SPRING, duration: 1.1 } } }}
      />
    </motion.div>
  );
}
