"use client";

import { motion, useSpring, type MotionValue } from "motion/react";
import { TransitionLink } from "../PageTransition";
import { useEffect, useRef, useState } from "react";
import { colors, services } from "@/content/site";
import { useI18n } from "@/i18n/I18nProvider";
import { mediaSrc } from "../mediaStore";
import { SectionLabel } from "../SectionLabel";
import { Reveal, RevealLines } from "../Reveal";

/**
 * Numbered service rows, each a link to its page. Each row owns a signal colour;
 * hovering a row nudges its title and shows its film in a window at the pointer.
 */
// Critically damped: the window trails the pointer without overshoot.
const SPRING = { type: "spring", bounce: 0, duration: 0.5 } as const;

export function Services() {
  const { t } = useI18n();
  const [active, setActive] = useState<string | null>(null);
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  return (
    <section id="services" className="section">
      <div className="wrap">
        <div className="mb-[clamp(48px,8vw,120px)] grid grid-cols-12 gap-x-6 gap-y-6">
          <SectionLabel index="01" label={t.services.label} color="tomato" className="col-span-12 md:col-span-3 md:pt-[0.55em]" />
          <Reveal delay={0.08} className="col-span-12 md:col-span-9 lg:col-span-8">
            <h2 className="text-[clamp(26px,3.3vw,52px)] leading-[1.1] font-light tracking-[-0.025em]">
              {t.services.heading.before}
              <em className="font-serif tracking-normal">{t.services.heading.em}</em>
              {t.services.heading.after}
            </h2>
          </Reveal>
        </div>

        <ul
          className="border-b border-line"
          onPointerMove={(e) => {
            x.set(e.clientX);
            y.set(e.clientY);
          }}
          onPointerLeave={() => setActive(null)}
        >
          {services.map((s) => (
            <ServiceRow
              key={s.index}
              service={s}
              on={active === s.slug}
              onEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                if (!active) {
                  x.jump(e.clientX);
                  y.jump(e.clientY);
                }
                setActive(s.slug);
              }}
            />
          ))}
        </ul>
      </div>
      <HoverFilm active={active} x={x} y={y} />
    </section>
  );
}

/**
 * A small window that follows the pointer over the rows and plays the hovered
 * service's loop. Mouse only (`active` is set by mouse pointers); hidden for
 * touch screens and reduced motion.
 */
function HoverFilm({ active, x, y }: { active: string | null; x: MotionValue<number>; y: MotionValue<number> }) {
  const refs = useRef<Record<string, HTMLVideoElement | null>>({});

  useEffect(() => {
    for (const [slug, v] of Object.entries(refs.current)) {
      if (!v) continue;
      // The loops are downloaded by the loader (mediaStore): attach the in-memory
      // copies as soon as they exist (no second download); a loop hovered before
      // that streams from its URL.
      const src = mediaSrc(`/services/${slug}-hover.mp4`);
      const attach = src.startsWith("blob:") || (slug === active && !v.src);
      if (attach && v.src !== new URL(src, location.href).href) v.src = src;
      if (slug === active) v.play().catch(() => {});
      else v.pause();
    }
  }, [active]);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-40 hidden pointer-fine:block motion-reduce:hidden -mt-[150px] -ml-[150px] h-[300px] w-[300px] overflow-hidden rounded-[22px] bg-night shadow-[0_24px_60px_-20px_rgb(14_14_13/0.45)]"
      style={{ x, y }}
      initial={false}
      animate={{ scale: active ? 1 : 0, opacity: active ? 1 : 0 }}
      transition={SPRING}
    >
      {services.map((s) => (
        <video
          key={s.slug}
          ref={(el) => {
            refs.current[s.slug] = el;
          }}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
          style={{ opacity: active === s.slug ? 1 : 0 }}
          muted
          loop
          playsInline
          preload="auto"
        />
      ))}
    </motion.div>
  );
}

function ServiceRow({
  service: s,
  on,
  onEnter,
}: {
  service: (typeof services)[number];
  on: boolean;
  onEnter: (e: React.PointerEvent) => void;
}) {
  const { t } = useI18n();
  const copy = t.services.items[s.slug];
  return (
    <li className="relative overflow-hidden border-t border-line" onPointerEnter={onEnter}>
      <TransitionLink
        href={`/services/${s.slug}`}
        prefetch
        className="relative grid grid-cols-12 items-start gap-x-6 gap-y-4 py-[clamp(24px,3.2vw,48px)]"
      >
        <span className="col-span-2 flex items-center gap-2 pt-[0.55em] font-serif text-[22px] italic md:col-span-1">
          <span
            aria-hidden
            className="h-2.5 w-2.5"
            style={{ background: colors[s.color] }}
          />
          <span className={on ? "" : "text-mute"}>{s.index}</span>
        </span>

        <RevealLines
          as="h3"
          className="col-span-10 text-[clamp(64px,9vw,150px)] leading-[0.9] font-light tracking-[-0.05em] md:col-span-6"
          lineClassName={`transition-transform duration-500 ease-[var(--ease-out)] ${on ? "translate-x-3" : ""}`}
          lines={[copy.title]}
        />

        <Reveal delay={0.12} className="col-span-12 md:col-span-5 md:pt-[0.6em]">
          <p className="max-w-[40ch] text-[16px] leading-[1.5]">{copy.summary}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {copy.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-current/20 px-2.5 py-1 font-mono text-[11px] uppercase opacity-75"
              >
                {tag}
              </li>
            ))}
          </ul>
        </Reveal>

      </TransitionLink>
    </li>
  );
}
