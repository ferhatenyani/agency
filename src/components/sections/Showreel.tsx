"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "../Reveal";

const fmt = (s: number) => `00:${String(Math.floor(s)).padStart(2, "0")}`;

/**
 * Dark band under the hero (14islands). The frame grows to full width as it
 * scrolls in. The reel (/public/showreel.mp4) comes from the HyperFrames film
 * on the feat/showreel-video branch (reel/), commit f428587. It is silent.
 * Autoplays muted while on screen; stays paused for reduced motion.
 */
export function Showreel() {
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const userPaused = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      video.play().catch(() => {});
    } else {
      userPaused.current = true;
      video.pause();
    }
  };
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.62, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [28, 4]);
  const labelY = useTransform(scrollYProgress, [0, 1], ["40%", "0%"]);

  return (
    <section ref={ref} aria-label="Showreel" className="bg-night text-night-ink">
      <div className="wrap pt-[clamp(20px,3vw,40px)] pb-[var(--section-y)]">
        <motion.div
          style={{ scale, borderRadius: radius }}
          className="placeholder-grid relative aspect-video w-full origin-top overflow-hidden"
        >
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            poster="/showreel.jpg"
            muted
            loop
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            aria-label="Our process, from idea to shipped: discover, design, build, AI agents with MCP, RAG and evals, scale"
          >
            {/* MP4 only: a WebM that fails to decode blocks the fallback in Chrome */}
            <source src="/showreel.mp4" type="video/mp4" />
          </video>
          <motion.div style={{ y: labelY }} className="pointer-events-none absolute inset-0 flex items-end justify-between p-3 sm:p-5">
            <span className="meta rounded-full bg-night/70 px-3 py-1.5 font-mono text-night-ink backdrop-blur">(Reel) Process</span>
            <button
              type="button"
              onClick={toggle}
              className="pointer-events-auto flex min-h-11 items-center gap-2.5 rounded-full bg-night/70 py-1.5 pr-4 pl-1.5 font-mono text-[12px] text-night-ink backdrop-blur transition-colors hover:bg-night"
              aria-label={playing ? "Pause showreel" : "Play showreel"}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime text-ink">
                {playing ? (
                  <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden>
                    <path d="M0 0h3.5v12H0zM6.5 0H10v12H6.5z" fill="currentColor" />
                  </svg>
                ) : (
                  <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden>
                    <path d="M0 0 10 6 0 12Z" fill="currentColor" />
                  </svg>
                )}
              </span>
              {fmt(time)} / {fmt(duration || 33)}
            </button>
          </motion.div>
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
