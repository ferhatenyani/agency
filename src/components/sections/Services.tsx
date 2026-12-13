"use client";

import { useState } from "react";
import { colors, services } from "@/content/site";
import { Reveal, RevealLines } from "../Reveal";

/**
 * Numbered service rows. Each row owns a signal colour that blooms out of the
 * cursor (or the tap point on touch) like a drop of ink, and drains back out
 * toward where the pointer left.
 */
export function Services() {
  return (
    <section id="services" className="section">
      <div className="wrap">
        <div className="mb-[clamp(48px,8vw,120px)] grid grid-cols-12 gap-x-6 gap-y-6">
          <Reveal className="col-span-12 md:col-span-3">
            <p className="meta text-mute">(01) Services</p>
          </Reveal>
          <Reveal delay={0.08} className="col-span-12 md:col-span-9 lg:col-span-8">
            <h2 className="text-[clamp(26px,3.3vw,52px)] leading-[1.1] font-light tracking-[-0.025em]">
              From first sketch to a{" "}
              <em className="font-serif tracking-normal">shipped</em> product. We cover the web, the
              phone in your pocket and the AI that ties them together.
            </h2>
          </Reveal>
        </div>

        <ul className="border-b border-line">
          {services.map((s) => (
            <ServiceRow key={s.index} service={s} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function ServiceRow({ service: s }: { service: (typeof services)[number] }) {
  const [on, setOn] = useState(false);
  const [origin, setOrigin] = useState({ x: "50%", y: "50%" });
  const dark = s.color === "cobalt" || s.color === "navy";

  const place = (e: React.PointerEvent<HTMLLIElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin({ x: `${e.clientX - r.left}px`, y: `${e.clientY - r.top}px` });
  };

  return (
    <li
      className="relative cursor-default overflow-hidden border-t border-line"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        place(e);
        setOn(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        place(e);
        setOn(false);
      }}
      onClick={(e) => {
        // touch: tap toggles the bloom from the tap point
        if (window.matchMedia("(hover: hover)").matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin({ x: `${e.clientX - r.left}px`, y: `${e.clientY - r.top}px` });
        setOn((v) => !v);
      }}
      style={{ color: on && dark ? "var(--paper)" : undefined, transition: "color 400ms" }}
    >
      <span
        aria-hidden
        className="absolute inset-0 transition-[clip-path] duration-700 ease-[var(--ease-out)]"
        style={{
          background: colors[s.color],
          clipPath: `circle(${on ? "150%" : "0%"} at ${origin.x} ${origin.y})`,
        }}
      />
      <div className="relative grid grid-cols-12 items-start gap-x-6 gap-y-4 py-[clamp(24px,3.2vw,48px)]">
        <span className="col-span-2 flex items-center gap-2 pt-[0.6em] font-mono text-[12px] md:col-span-1">
          <span
            aria-hidden
            className="h-2.5 w-2.5 transition-transform duration-500"
            style={{ background: colors[s.color], scale: on ? 0 : 1 }}
          />
          <span className={on ? "" : "text-mute"}>{s.index}</span>
        </span>

        <RevealLines
          as="h3"
          className="col-span-10 text-[clamp(64px,9vw,150px)] leading-[0.9] font-light tracking-[-0.05em] md:col-span-6"
          lineClassName={`transition-transform duration-500 ease-[var(--ease-out)] ${on ? "translate-x-3" : ""}`}
          lines={[s.title]}
        />

        <Reveal delay={0.12} className="col-span-12 md:col-span-4 md:pt-[0.6em]">
          <p className="max-w-[40ch] text-[16px] leading-[1.5]">{s.summary}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {s.tags.map((t) => (
              <li
                key={t}
                className="rounded-full border border-current/20 px-2.5 py-1 font-mono text-[11px] uppercase opacity-75"
              >
                {t}
              </li>
            ))}
          </ul>
        </Reveal>

        <span
          aria-hidden
          className={`hidden h-11 w-11 items-center justify-center justify-self-end rounded-full border transition-colors duration-300 md:col-span-1 md:flex ${
            on ? "border-current bg-current" : "border-line"
          }`}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            className={`transition-transform duration-300 ${on ? "rotate-0" : "-rotate-45"}`}
            style={{ color: on ? colors[s.color] : undefined }}
          >
            <path d="M1 7h12M8 2l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </span>
      </div>
    </li>
  );
}
