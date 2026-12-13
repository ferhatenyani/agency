"use client";

import { colors, process, stack, type ColorKey } from "@/content/site";
import { Reveal, RevealLines } from "../Reveal";

const STEP_COLORS: ColorKey[] = ["cobalt", "pink", "sun", "lime"];

export function Process() {
  return (
    <section id="process" className="section pt-0">
      <div className="wrap">
        <div className="mb-[clamp(56px,8vw,120px)] grid grid-cols-12 items-end gap-x-6 gap-y-6 border-t border-line pt-[var(--section-y)]">
          <Reveal className="col-span-12 md:col-span-3">
            <p className="meta text-mute">(03) Process</p>
          </Reveal>
          <RevealLines
            as="h2"
            className="col-span-12 text-[clamp(56px,9vw,150px)] leading-[0.9] font-light tracking-[-0.05em] md:col-span-9"
            lines={[
              <>
                How we <em className="font-serif tracking-[-0.02em]">ship</em>
              </>,
            ]}
          />
        </div>

        <ol className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((step, i) => (
            <li key={step.index}>
              <Reveal delay={i * 0.08} className="relative border-t border-ink pt-5 pb-10">
                <span
                  aria-hidden
                  className="absolute -top-px left-0 h-[3px] w-12"
                  style={{ background: colors[STEP_COLORS[i % STEP_COLORS.length]] }}
                />
                <span className="font-mono text-[12px] text-mute">{step.index}</span>
                <h3 className="mt-6 text-[clamp(26px,2.4vw,36px)] leading-none font-light tracking-[-0.03em]">
                  {step.title}
                </h3>
                <p className="mt-4 max-w-[32ch] text-[15px] leading-[1.5] text-ink/70">{step.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Tools marquee. Pauses on hover; static for reduced motion. */
export function StackMarquee() {
  const items = [...stack, ...stack];
  return (
    <section aria-label="Tools we use" className="border-y border-line py-[clamp(28px,4vw,56px)]">
      <div className="wrap mb-5">
        <p className="meta text-mute">Tools we ship with</p>
      </div>
      <div className="marquee overflow-hidden">
        <ul className="marquee-track flex w-max items-center">
          {items.map((name, i) => (
            <li
              key={i}
              aria-hidden={i >= stack.length}
              className="flex items-center text-[clamp(36px,5.4vw,88px)] leading-none font-light tracking-[-0.04em] whitespace-nowrap"
            >
              <span className="px-[0.35em]">{name}</span>
              <span className="font-serif text-[0.7em] text-accent italic">/</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
