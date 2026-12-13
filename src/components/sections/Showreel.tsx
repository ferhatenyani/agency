"use client";

import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "../Reveal";

/**
 * Dark band under the hero (14islands). The frame grows to full width as it
 * scrolls in. The reel loops while on screen, muted until the visitor turns the
 * sound on (browsers block autoplay with sound). Visitors who prefer reduced
 * motion get the poster until they press play.
 */
export function Showreel() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.62, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [28, 4]);

  const video = useRef<HTMLVideoElement>(null);
  const inView = useInView(video);
  const reducedMotion = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null); // the visitor's own play/pause
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    // play() rejects when the browser blocks autoplay: the poster and the button remain.
    if (inView && (choice ?? !reducedMotion)) el.play().catch(() => {});
    else el.pause();
  }, [inView, choice, reducedMotion]);

  return (
    <section ref={ref} aria-label="Showreel" className="bg-night text-night-ink">
      <div className="wrap pt-[clamp(20px,3vw,40px)] pb-[var(--section-y)]">
        <motion.div
          style={{ scale, borderRadius: radius }}
          className="relative aspect-video w-full origin-top overflow-hidden"
        >
          <video
            ref={video}
            src="/showreel.mp4"
            poster="/showreel.jpg"
            muted={!sound}
            loop
            playsInline
            preload="metadata"
            aria-label="Our process, from idea to shipped: discover, design, build, AI agents with MCP, RAG and evals, scale"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            aria-label={sound ? "Turn sound off" : "Turn sound on"}
            onClick={() => setSound(!sound)}
            className="absolute right-16 bottom-3 flex h-11 w-11 items-center justify-center rounded-full bg-night/70 text-night-ink transition-colors hover:bg-night sm:right-[68px] sm:bottom-4"
          >
            <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden>
              <path d="M0 4.5h3L7.5 1v12L3 9.5H0Z" fill="currentColor" />
              <path
                d={sound ? "M10.5 4.5q2 2.5 0 5M13 2q4 5 0 10" : "m11 4.5 5 5m0-5-5 5"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause video" : "Play video"}
            onClick={() => setChoice(!playing)}
            className="absolute right-3 bottom-3 flex h-11 w-11 items-center justify-center rounded-full bg-night/70 text-night-ink transition-colors hover:bg-night sm:right-4 sm:bottom-4"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden>
              <path d={playing ? "M2 1h3.5v12H2zM8.5 1H12v12H8.5z" : "M2 0.5 13 7 2 13.5Z"} />
            </svg>
          </button>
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
