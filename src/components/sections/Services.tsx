"use client";

import { useState } from "react";
import { colors, services } from "@/content/site";
import { PixelCover } from "../pixels/PixelCover";
import { Reveal, RevealLines } from "../Reveal";

/**
 * Numbered service rows. Each row owns a signal colour that floods in as square
 * pixels from the cursor entry point (the reel's wipe) and drains toward the
 * exit point. Touch: tap toggles.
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

  return (
    <li
      className="relative cursor-default overflow-hidden border-t border-line"
      onPointerEnter={(e) => e.pointerType === "mouse" && setOn(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOn(false)}
      onClick={() => {
        // touch: a tap toggles (the pixel flood toggles itself too)
        if (!window.matchMedia("(hover: hover)").matches) setOn((v) => !v);
      }}
    >
      {/* pixel flood from the cursor entry point, drains toward the exit */}
      <PixelCover color={colors[s.color]} hover="flood" cell={22} />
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
