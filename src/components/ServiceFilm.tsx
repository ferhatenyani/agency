"use client";

import { useEffect, useRef } from "react";
import { mediaSrc } from "./mediaStore";

/**
 * A service's film, same pattern as the Showreel: 16:9 on desktop, 9:16 on phones,
 * the still as a background (poster cannot follow the screen size), autoplay only
 * while on screen. Silent. Reduced motion keeps the still.
 */
export function ServiceFilm({ slug, label }: { slug: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The loader downloaded the right cut for this screen (mediaStore); played
    // from memory it starts at once. Direct visits stream it from its URL.
    const phone = window.matchMedia("(max-width: 767px)").matches;
    const src = mediaSrc(`/services/${slug}${phone ? "-mobile" : ""}.mp4`);
    if (video.src !== src) video.src = src;
    if (src.startsWith("blob:")) video.preload = "auto";
    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? video.play().catch(() => {}) : video.pause()),
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [slug]);

  return (
    <div className="relative mx-auto aspect-[9/16] w-[min(100%,calc((100svh-120px)*9/16))] overflow-hidden rounded-[clamp(16px,2vw,28px)] md:aspect-video md:w-full">
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full bg-[image:var(--m)] bg-cover bg-center object-cover md:bg-[image:var(--d)]"
        style={{ "--m": `url(/services/${slug}-mobile.jpg)`, "--d": `url(/services/${slug}.jpg)` } as React.CSSProperties}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
      />
    </div>
  );
}
