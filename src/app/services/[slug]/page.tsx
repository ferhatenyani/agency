import type { Metadata } from "next";
import Link from "next/link";
import { BackButton } from "@/components/BackButton";
import { TransitionLink } from "@/components/PageTransition";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Reveal, RevealLines } from "@/components/Reveal";
import { SectionLabel } from "@/components/SectionLabel";
import { ServiceFilm } from "@/components/ServiceFilm";
import { Contact } from "@/components/sections/Contact";
import { colors, services, site } from "@/content/site";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) return {};
  return {
    title: `${s.title} — ${site.name}`,
    description: s.summary,
    alternates: { canonical: `/services/${s.slug}` },
  };
}

// The header and footer are the same on every service, so they form the shared
// shell; only the body reads the slug, inside Suspense (instant navigations).
export default function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <Header />
      <Suspense fallback={<main id="main" className="min-h-svh bg-paper" />}>
        <ServiceBody params={params} />
      </Suspense>
      <Contact />
    </>
  );
}

function Header() {
  return (
    <header className="wrap fixed inset-x-0 top-0 z-50 flex items-center justify-between py-3">
      <div className="flex items-center gap-2">
        <Link
          href="/"
          className="rounded-full border border-line bg-paper/85 px-4 py-[7px] text-[17px] font-medium tracking-[-0.01em] backdrop-blur-md"
        >
          {site.name}
          <sup className="ml-px text-[10px] text-tomato">®</sup>
        </Link>
        <BackButton />
      </div>
      <Link
        href="/#contact"
        className="rounded-full bg-lime px-[18px] py-[9px] text-[14px] text-ink transition-colors duration-300 hover:bg-tomato"
      >
        Let&apos;s talk
      </Link>
    </header>
  );
}

async function ServiceBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = services.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const s = services[i];
  const next = services[(i + 1) % services.length];
  const accent = colors[s.color];

  return (
    <main id="main" className="bg-paper text-ink">
      {/* Title */}
      <section className="wrap pt-[clamp(120px,16vw,200px)] pb-[clamp(40px,6vw,80px)]">
        <div className="grid grid-cols-12 gap-x-6 gap-y-8">
          <SectionLabel
            index={s.index}
            label="Services"
            color={s.color}
            className="col-span-12 md:col-span-3 md:pt-[0.55em]"
          />
          <div className="col-span-12 md:col-span-9">
            <h1 className="sr-only">{s.title}</h1>
            <RevealLines
              className="text-[clamp(96px,18vw,300px)] leading-[0.82] font-light tracking-[-0.06em]"
              lines={[s.title]}
              delay={0.5}
            />
            <div className="mt-[clamp(24px,3vw,48px)] grid gap-6 md:grid-cols-2">
              <RevealLines
                as="p"
                delay={0.65}
                className="text-[clamp(20px,1.8vw,28px)] leading-[1.25] font-light tracking-[-0.015em]"
                lines={[s.summary]}
              />
              <Reveal delay={0.75}>
              <ul className="flex flex-wrap content-start gap-1.5 md:justify-end">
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
            </div>
          </div>
        </div>
      </section>

      {/* Film */}
      <section
        aria-label={`${s.title} film`}
        className="wrap pb-[var(--section-y)]"
      >
        <Reveal y={48}>
          <ServiceFilm
            slug={s.slug}
            label={`How we work on ${s.title}: ${s.tech.map((t) => t.title).join(", ")}`}
          />
        </Reveal>
      </section>

      {/* With you: a timeline, read left to right like the weeks it covers */}
      <section className="wrap pb-[var(--section-y)]">
        <div className="grid grid-cols-12 gap-x-6 gap-y-6">
          <SectionLabel
            label="With you"
            color={s.color}
            className="col-span-12 md:col-span-3 md:pt-[0.55em]"
          />
          <Reveal className="col-span-12 md:col-span-9" delay={0.08}>
            <p className="max-w-[24ch] text-[clamp(26px,3.3vw,52px)] leading-[1.1] font-light tracking-[-0.025em]">
              What you see, <em className="font-serif tracking-normal">step by step.</em>
            </p>
          </Reveal>
        </div>
        <ol className="relative mt-[clamp(40px,5vw,72px)] grid gap-y-10 border-l border-line pl-6 md:grid-cols-4 md:gap-x-6 md:border-t md:border-l-0 md:pt-10 md:pl-0">
          {s.client.map((c, k) => (
            <li key={c.title} className="relative">
              <span
                aria-hidden
                className="absolute top-[0.35em] -left-[calc(1.5rem+6px)] h-3 w-3 md:-top-[calc(2.5rem+6px)] md:left-0"
                style={{ background: accent }}
              />
              <Reveal delay={k * 0.08}>
                <span className="font-mono text-[11px] uppercase text-mute">
                  Step {String(k + 1).padStart(2, "0")}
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
              label="Under the hood"
              color={s.color}
              dark
              className="col-span-12 md:col-span-3 md:pt-[0.55em]"
            />
            <Reveal className="col-span-12 md:col-span-9" delay={0.08}>
              <p className="max-w-[26ch] text-[clamp(26px,3.3vw,52px)] leading-[1.1] font-light tracking-[-0.025em]">
                How it is built,{" "}
                <em className="font-serif tracking-normal" style={{ color: accent }}>
                  in plain words.
                </em>
              </p>
            </Reveal>
          </div>

          <div className="mt-[clamp(40px,5vw,72px)] overflow-hidden rounded-[clamp(14px,1.4vw,22px)] border border-night-line bg-night-2">
            <div className="flex items-center gap-2 border-b border-night-line px-5 py-3.5">
              <span className="h-2.5 w-2.5 rounded-full bg-night-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-night-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-night-line" />
              <span className="ml-3 font-mono text-[12px] text-night-mute">
                ~/{s.slug}/stack.md
              </span>
            </div>
            <ol className="grid gap-px bg-night-line md:grid-cols-2">
              {s.tech.map((t, k) => (
                <li
                  key={t.title}
                  className={`bg-night-2 ${k === s.tech.length - 1 && s.tech.length % 2 ? "md:col-span-2" : ""}`}
                >
                  <Reveal delay={k * 0.05} className="h-full p-[clamp(20px,2.4vw,36px)]">
                    <span className="font-mono text-[12px]" style={{ color: accent }}>
                      {"// "}
                      {String(k + 1).padStart(2, "0")}
                    </span>
                    <h2 className="mt-3 text-[clamp(22px,2vw,30px)] leading-[1.1] font-light tracking-[-0.025em]">
                      {t.title}
                    </h2>
                    <p className="mt-3 max-w-[52ch] font-mono text-[13px] leading-[1.65] text-night-ink/65">
                      {t.body}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Next */}
      {/* Next: a full-bleed band in the next service's own colour */}
      <TransitionLink
        href={`/services/${next.slug}`}
        className="group block text-ink"
        style={{ background: colors[next.color] }}
      >
        <div className="wrap pt-[clamp(28px,3vw,44px)] pb-[clamp(40px,5vw,72px)]">
          <div className="flex items-center justify-between border-b border-ink/15 pb-4 font-mono text-[12px] uppercase">
            <span>Next service</span>
            <span>
              {next.index} / {String(services.length).padStart(2, "0")}
            </span>
          </div>
          <div className="mt-[clamp(28px,5vw,72px)] flex items-end justify-between gap-6">
            <span className="text-[clamp(88px,17vw,280px)] leading-[0.8] font-light tracking-[-0.06em] transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-[0.06em]">
              {next.title}
            </span>
            <span
              aria-hidden
              className="mb-[0.6vw] grid aspect-square w-[clamp(64px,8vw,128px)] shrink-0 place-items-center rounded-full bg-ink text-[clamp(24px,3vw,44px)] text-paper transition-transform duration-500 ease-[var(--ease-out)] group-hover:-rotate-45"
            >
              →
            </span>
          </div>
          <p className="mt-[clamp(20px,2.5vw,36px)] max-w-[44ch] text-[clamp(16px,1.3vw,20px)] leading-[1.4]">
            {next.summary}
          </p>
        </div>
      </TransitionLink>
    </main>
  );
}
