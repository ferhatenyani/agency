"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Reveal } from "../Reveal";

/**
 * Dark band under the hero (14islands). The frame grows to full width as it
 * scrolls in. Placeholder until a reel exists: drop a video into
 * /public/showreel.mp4 and swap the placeholder div for a <video>.
 */
export function Showreel() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.62, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [28, 4]);
  const labelY = useTransform(scrollYProgress, [0, 1], ["40%", "0%"]);

  return (
    <section ref={ref} aria-label="Showreel" className="bg-night text-night-ink">
      <div className="wrap pt-[clamp(20px,3vw,40px)] pb-[var(--section-y)]">
        <motion.div
          style={{ scale, borderRadius: radius }}
          className="placeholder-grid relative aspect-[16/10] w-full origin-top overflow-hidden sm:aspect-[16/8]"
        >
          <motion.div style={{ y: labelY }} className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-night-ink text-night sm:h-28 sm:w-28">
              <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden>
                <path d="M0 0 18 10 0 20Z" fill="currentColor" />
              </svg>
            </span>
            <span className="meta font-mono text-night-mute">Showreel / coming soon</span>
          </motion.div>
          <span className="meta absolute bottom-4 left-4 font-mono text-night-mute">(Reel)</span>
          <span className="meta absolute right-4 bottom-4 font-mono text-night-mute">00:00 / 01:30</span>
        </motion.div>

        <div className="mt-[clamp(48px,7vw,96px)] grid grid-cols-12 gap-x-6 gap-y-6">
          <Reveal className="col-span-12 md:col-span-3">
            <p className="meta text-night-mute">(About)</p>
          </Reveal>
          <Reveal delay={0.08} className="col-span-12 md:col-span-9 lg:col-span-8">
            <p className="text-[clamp(26px,3.3vw,52px)] leading-[1.1] font-light tracking-[-0.025em]">
              A small senior team of designers and engineers. We sit between product, design and
              code, so ideas reach users{" "}
              <em className="font-serif tracking-normal text-accent">without getting lost</em> in
              handovers.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
