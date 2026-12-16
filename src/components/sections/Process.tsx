"use client";

import { colors, stack, type ColorKey } from "@/content/site";
import { useI18n } from "@/i18n/I18nProvider";
import { SectionLabel } from "../SectionLabel";
import { Reveal, RevealLines } from "../Reveal";

// One band per step; Build is the tall one because it is where most of the time goes.
const STEPS: { bg: ColorKey; big?: boolean }[] = [{ bg: "sky" }, { bg: "mint" }, { bg: "lime", big: true }, { bg: "ink" }];

export function Process() {
  const { t } = useI18n();
  return (
    <section id="process" className="section pt-0">
      <div className="wrap">
        <div className="mb-[clamp(56px,8vw,120px)] grid grid-cols-12 items-end gap-x-6 gap-y-6 border-t border-line pt-[var(--section-y)]">
          <SectionLabel index="03" label={t.nav.process} color="sun" className="col-span-12 self-start md:col-span-3" />
          <RevealLines
            as="h2"
            className="col-span-12 text-[clamp(56px,9vw,150px)] leading-[0.9] font-light tracking-[-0.05em] md:col-span-9"
            lines={[
              <>
                {t.process.title.before}
                <em className="font-serif tracking-[-0.02em]">{t.process.title.em}</em>
                {t.process.title.after}
              </>,
            ]}
          />
        </div>

        <ol className="flex flex-col">
          {t.process.steps.map((step, i) => {
            const c = STEPS[i % STEPS.length];
            const index = String(i + 1).padStart(2, "0");
            return (
              <li key={index}>
                <Reveal
                  delay={i * 0.06}
                  y={48}
                  className={`grid grid-cols-12 items-center gap-x-6 gap-y-3 px-[clamp(20px,2.4vw,36px)] py-[clamp(24px,3vw,40px)] ${
                    c.big ? "md:min-h-[clamp(220px,22vw,320px)]" : "md:min-h-[clamp(120px,11vw,160px)]"
                  }`}
                  style={{ background: colors[c.bg], color: c.bg === "ink" ? "var(--night-ink)" : "var(--ink)" }}
                >
                  <span className="col-span-2 font-serif text-[22px] italic md:col-span-1">{index}</span>
                  <h3
                    className={`col-span-10 leading-[0.9] font-light tracking-[-0.045em] md:col-span-5 ${
                      c.big ? "text-[clamp(64px,10vw,180px)]" : "text-[clamp(48px,6.4vw,104px)]"
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p className="col-span-12 max-w-[38ch] text-[16px] leading-[1.45] md:col-span-4">{step.body}</p>
                  <p className="col-span-12 text-[17px] font-medium md:col-span-2 md:text-end">
                    <span className="mb-1 block font-mono text-[11px] font-normal uppercase opacity-70">{t.process.youGet}</span>
                    {step.deliverable}
                  </p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** Tools marquee. Pauses on hover; static for reduced motion. */
export function StackMarquee() {
  const { t } = useI18n();
  const items = [...stack, ...stack];
  return (
    <section aria-label={t.process.toolsAria} className="border-y border-line py-[clamp(28px,4vw,56px)]">
      <div className="wrap mb-5">
        <p className="meta text-mute">{t.process.tools}</p>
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
