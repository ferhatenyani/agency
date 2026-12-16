"use client";

import Link from "next/link";
import { colors, services, site, type ServiceSlug } from "@/content/site";
import { fmt, useI18n } from "@/i18n/I18nProvider";
import { BackButton } from "./BackButton";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { TransitionLink } from "./PageTransition";
import { Reveal, RevealLines } from "./Reveal";
import { SectionLabel } from "./SectionLabel";
import { ServiceFilm } from "./ServiceFilm";

export function ServiceHeader() {
  const { t } = useI18n();
  return (
    <header className="wrap fixed inset-x-0 top-0 z-50 flex items-center justify-between py-3">
      <div className="flex items-center gap-2">
        <Link
          href="/"
          className="rounded-full border border-line bg-paper/85 px-4 py-[7px] text-[17px] font-medium tracking-[-0.01em] backdrop-blur-md"
        >
          {site.name}
          <sup className="ms-px text-[10px] text-tomato">®</sup>
        </Link>
        <BackButton />
      </div>
      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <Link
          href="/#contact"
          className="rounded-full bg-lime px-[18px] py-[9px] text-[14px] text-ink transition-colors duration-300 hover:bg-tomato"
        >
          {t.common.letsTalk}
        </Link>
      </div>
    </header>
  );
}

export function ServiceContent({ slug }: { slug: ServiceSlug }) {
  const { t } = useI18n();
  const i = services.findIndex((x) => x.slug === slug);
  const s = services[i];
  const copy = t.services.items[s.slug];
  const next = services[(i + 1) % services.length];
  const nextCopy = t.services.items[next.slug];
  const accent = colors[s.color];

  return (
    <main id="main" className="bg-paper text-ink">
      {/* Title */}
      <section className="wrap pt-[clamp(120px,16vw,200px)] pb-[clamp(40px,6vw,80px)]">
        <div className="grid grid-cols-12 gap-x-6 gap-y-8">
          <SectionLabel
            index={s.index}
            label={t.servicePage.label}
            color={s.color}
            className="col-span-12 md:col-span-3 md:pt-[0.55em]"
          />
          <div className="col-span-12 md:col-span-9">
            <h1 className="sr-only">{copy.title}</h1>
            <RevealLines
              className="text-[clamp(96px,18vw,300px)] leading-[0.82] font-light tracking-[-0.06em]"
              lines={[copy.title]}
              delay={0.5}
            />
            <div className="mt-[clamp(24px,3vw,48px)] grid gap-6 md:grid-cols-2">
              <RevealLines
                as="p"
                delay={0.65}
                className="text-[clamp(20px,1.8vw,28px)] leading-[1.25] font-light tracking-[-0.015em]"
                lines={[copy.summary]}
              />
              <Reveal delay={0.75}>
                <ul className="flex flex-wrap content-start gap-1.5 md:justify-end">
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
            </div>
          </div>
        </div>
      </section>

      {/* Film */}
      <section aria-label={fmt(t.servicePage.filmAria, { title: copy.title })} className="wrap pb-[var(--section-y)]">
        <Reveal y={48}>
          <ServiceFilm
            slug={s.slug}
            label={fmt(t.servicePage.filmLabel, { title: copy.title, list: copy.tech.map((x) => x.title).join(", ") })}
          />
        </Reveal>
      </section>

      {/* With you: a timeline, read in the direction of the weeks it covers */}
      <section className="wrap pb-[var(--section-y)]">
        <div className="grid grid-cols-12 gap-x-6 gap-y-6">
          <SectionLabel label={t.servicePage.withYou} color={s.color} className="col-span-12 md:col-span-3 md:pt-[0.55em]" />
          <Reveal className="col-span-12 md:col-span-9" delay={0.08}>
            <p className="max-w-[24ch] text-[clamp(26px,3.3vw,52px)] leading-[1.1] font-light tracking-[-0.025em]">
              {t.servicePage.withYouTitle.before}
              <em className="font-serif tracking-normal">{t.servicePage.withYouTitle.em}</em>
              {t.servicePage.withYouTitle.after}
            </p>
          </Reveal>
        </div>
        <ol className="relative mt-[clamp(40px,5vw,72px)] grid gap-y-10 border-s border-line ps-6 md:grid-cols-4 md:gap-x-6 md:border-t md:border-s-0 md:pt-10 md:ps-0">
          {copy.client.map((c, k) => (
            <li key={k} className="relative">
              <span
                aria-hidden
                className="absolute top-[0.35em] -start-[calc(1.5rem+6px)] h-3 w-3 md:-top-[calc(2.5rem+6px)] md:start-0"
                style={{ background: accent }}
              />
              <Reveal delay={k * 0.08}>
                <span className="font-mono text-[11px] uppercase text-mute">
                  {t.servicePage.step} {String(k + 1).padStart(2, "0")}
                </span>
                <h2 className="mt-2 text-[clamp(26px,2.4vw,36px)] leading-[1.05] font-light tracking-[-0.03em]">
                  {c.title}
                </h2>
                <p className="mt-3 max-w-[34ch] text-[16px] leading-[1.5] text-ink/75">{c.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* Under the hood: a dark spec sheet, cards in a code-window frame */}
      <section className="bg-night py-[var(--section-y)] text-night-ink">
        <div className="wrap">
          <div className="grid grid-cols-12 gap-x-6 gap-y-6">
            <SectionLabel
              label={t.servicePage.underHood}
              color={s.color}
              dark
              className="col-span-12 md:col-span-3 md:pt-[0.55em]"
            />
            <Reveal className="col-span-12 md:col-span-9" delay={0.08}>
              <p className="max-w-[26ch] text-[clamp(26px,3.3vw,52px)] leading-[1.1] font-light tracking-[-0.025em]">
                {t.servicePage.underHoodTitle.before}
                <em className="font-serif tracking-normal" style={{ color: accent }}>
                  {t.servicePage.underHoodTitle.em}
                </em>
                {t.servicePage.underHoodTitle.after}
              </p>
            </Reveal>
          </div>

          <div className="mt-[clamp(40px,5vw,72px)] overflow-hidden rounded-[clamp(14px,1.4vw,22px)] border border-night-line bg-night-2">
            <div className="flex items-center gap-2 border-b border-night-line px-5 py-3.5">
              <span className="h-2.5 w-2.5 rounded-full bg-night-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-night-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-night-line" />
              <span className="ml-3 font-mono text-[12px] text-night-mute">~/{s.slug}/stack.md</span>
            </div>
            <ol className="grid gap-px bg-night-line md:grid-cols-2">
              {copy.tech.map((x, k) => (
                <li
                  key={k}
                  className={`bg-night-2 ${k === copy.tech.length - 1 && copy.tech.length % 2 ? "md:col-span-2" : ""}`}
                >
                  <Reveal delay={k * 0.05} className="h-full p-[clamp(20px,2.4vw,36px)]">
                    <span className="inline-block font-mono text-[12px]" style={{ color: accent }}>
                      {"// "}
                      {String(k + 1).padStart(2, "0")}
                    </span>
                    <h2 className="mt-3 text-[clamp(22px,2vw,30px)] leading-[1.1] font-light tracking-[-0.025em]">
                      {x.title}
                    </h2>
                    <p className="mt-3 max-w-[52ch] font-mono text-[13px] leading-[1.65] text-night-ink/65">{x.body}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Next: a full-bleed band in the next service's own colour */}
      <TransitionLink href={`/services/${next.slug}`} className="group block text-ink" style={{ background: colors[next.color] }}>
        <div className="wrap pt-[clamp(28px,3vw,44px)] pb-[clamp(40px,5vw,72px)]">
          <div className="flex items-center justify-between border-b border-ink/15 pb-4 font-mono text-[12px] uppercase">
            <span>{t.servicePage.nextService}</span>
            <span>
              {next.index} / {String(services.length).padStart(2, "0")}
            </span>
          </div>
          <div className="mt-[clamp(28px,5vw,72px)] flex items-end justify-between gap-6">
            <span className="text-[clamp(88px,17vw,280px)] leading-[0.8] font-light tracking-[-0.06em] transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-[0.06em]">
              {nextCopy.title}
            </span>
            <span
              aria-hidden
              className="mb-[0.6vw] grid aspect-square w-[clamp(64px,8vw,128px)] shrink-0 place-items-center rounded-full bg-ink text-[clamp(24px,3vw,44px)] text-paper transition-transform duration-500 ease-[var(--ease-out)] group-hover:-rotate-45"
            >
              →
            </span>
          </div>
          <p className="mt-[clamp(20px,2.5vw,36px)] max-w-[44ch] text-[clamp(16px,1.3vw,20px)] leading-[1.4]">
            {nextCopy.summary}
          </p>
        </div>
      </TransitionLink>
    </main>
  );
}
