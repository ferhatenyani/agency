"use client";

import { useLenis } from "lenis/react";
import { useI18n } from "@/i18n/I18nProvider";
import { PixelField } from "../PixelField";
import { Reveal } from "../Reveal";

export function Hero() {
  const lenis = useLenis();
  const { t } = useI18n();

  return (
    <section
      id="top"
      className="relative flex h-[100svh] min-h-[520px] flex-col pt-20 pb-[calc(max(12px,env(safe-area-inset-bottom))+104px)] sm:pt-24 sm:pb-[124px]"
    >
      {/* Pixel field behind the whole hero: a thin strip over [data-pxband], plus
          the cursor's heat trail anywhere. Copy marked data-pxsafe stays clear. */}
      <PixelField variant="hero" className="absolute inset-0 z-0" />

      <div className="wrap relative z-10">
        <div className="mt-4 grid grid-cols-12 gap-x-6 sm:mt-8">
          <Reveal onLoad delay={0.6} className="col-span-12 sm:col-span-7 sm:col-start-6 lg:col-span-4 lg:col-start-9">
            <div data-pxsafe className="flex flex-col">
              <p className="max-w-[40ch] text-[15px] leading-[1.45] text-ink/80">{t.site.description}</p>
              <a
                href="#contact"
                onClick={(e) => {
                  const el = document.getElementById("contact");
                  if (!el || !lenis) return;
                  e.preventDefault();
                  lenis.scrollTo(el, { duration: 1.4 });
                }}
                className="meta group mt-5 inline-flex self-end sm:self-start min-h-12 items-center gap-2 rounded-full bg-ink px-5 text-paper transition-[background-color,transform] duration-200 hover:bg-tomato active:scale-[0.97]"
              >
                <span>{t.hero.cta}</span>
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </a>
            </div>
          </Reveal>
        </div>
      </div>

      {/* breathing room between the intro and the headline; absorbs whatever height is left */}
      <div aria-hidden className="min-h-[8svh] flex-1" />

      <div className="wrap relative z-10">
        <h1 className="sr-only">{t.hero.srTitle}</h1>
        {/* Sized by width AND height, so all three lines clear the nav dock on any screen. */}
        <div className="text-[min(15.5vw,14svh)] leading-[0.82] font-normal tracking-[-0.05em] sm:text-[min(12.5vw,15svh)]"
        >
          <div aria-hidden>
            <span data-pxsafe className="block w-fit">{t.hero.line1}</span>
            {/* the "&" line has barely any height of its own: it hangs in the seam,
                and "Intelligence" starts just past it, stepping down diagonally */}
            <span className="-mt-[0.1em] -mb-[0.14em] flex h-[0.42em] items-center ps-[0.02em] sm:ps-[1.1em]">
              <span data-pxsafe className="font-serif text-[0.78em] leading-none font-normal italic tracking-normal text-tomato">
                {t.hero.amp}
              </span>
            </span>
            <span className="block ps-[0.38em] sm:ps-[1.3em]">
              <span data-pxsafe>{t.hero.line2}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
