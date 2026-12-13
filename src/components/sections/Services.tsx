"use client";

import { services } from "@/content/site";
import { Reveal, RevealLines } from "../Reveal";

/** Numbered service rows (Geex) with Detroit line reveals and a fill on hover. */
export function Services() {
  return (
    <section id="services" className="section">
      <div className="wrap">
        <div className="mb-[clamp(56px,8vw,120px)] grid grid-cols-12 gap-x-6 gap-y-6">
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
            <li key={s.index} className="group relative border-t border-line">
              <span
                aria-hidden
                className="absolute inset-0 origin-bottom scale-y-0 bg-paper-2 transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-y-100"
              />
              <div className="relative grid grid-cols-12 items-start gap-x-6 gap-y-4 py-[clamp(24px,3.2vw,48px)]">
                <span className="col-span-2 pt-[0.6em] font-mono text-[12px] text-mute md:col-span-1">
                  {s.index}
                </span>

                <RevealLines
                  as="h3"
                  className="col-span-10 text-[clamp(56px,9vw,150px)] leading-[0.9] font-light tracking-[-0.05em] md:col-span-6"
                  lineClassName="transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-3"
                  lines={[s.title]}
                />

                <Reveal delay={0.12} className="col-span-12 md:col-span-4 md:pt-[0.6em]">
                  <p className="max-w-[40ch] text-[16px] leading-[1.5]">{s.summary}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {s.tags.map((t) => (
                      <li
                        key={t}
                        className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] uppercase text-ink/70"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </Reveal>

                <span
                  aria-hidden
                  className="hidden h-11 w-11 items-center justify-center justify-self-end rounded-full border border-line transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-paper md:col-span-1 md:flex"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" className="-rotate-45 transition-transform duration-300 group-hover:rotate-0">
                    <path d="M1 7h12M8 2l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
