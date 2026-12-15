"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { SectionLabel } from "../SectionLabel";
import { Reveal } from "../Reveal";

/**
 * Dark band under the hero (14islands). The frame grows to the full width as it
 * scrolls in. It has the film's own shape (8:3 desktop, 9:16 phones) and fits
 * between the top bar and the pill nav, so the whole film is always seen. Source: reel/ on the feat/showreel-video branch.
 * Silent. Autoplays while on screen; reduced motion gets a still.
 */
export function Showreel() {
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.62, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [28, 0]);

  return (
    <section ref={ref} aria-label="Showreel" className="bg-night text-night-ink">
      <div className="overflow-hidden pt-[76px] pb-[var(--section-y)]">
        <motion.div
          style={{ scale, borderRadius: radius }}
          className="relative mx-auto aspect-[9/16] w-[min(100%,calc((100svh-172px)*9/16))] origin-top overflow-hidden md:aspect-[8/3] md:w-[min(100%,calc((100svh-172px)*8/3))]"
        >
          <video
            ref={videoRef}
            // Still as a background, not `poster`: poster cannot change with the screen size.
            className="absolute inset-0 h-full w-full bg-[url(/showreel-mobile.jpg)] bg-cover bg-center object-cover md:bg-[url(/showreel.jpg)]"
            muted
            loop
            playsInline
            preload="none"
            aria-label="Our process, from idea to shipped: discover, design, build, AI agents with MCP, RAG and evals, scale"
          >
            {/* MP4 only: a WebM that fails to decode blocks the fallback in Chrome */}
            <source src="/showreel-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
            <source src="/showreel.mp4" type="video/mp4" />
          </video>
        </motion.div>

        <div className="wrap mt-[clamp(48px,7vw,96px)] grid grid-cols-12 gap-x-6 gap-y-6">
          <SectionLabel label="About" color="tomato" dark className="col-span-12 self-start md:col-span-3 md:pt-[0.55em]" />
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
