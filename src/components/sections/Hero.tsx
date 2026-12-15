"use client";

import { useLenis } from "lenis/react";
import { site } from "@/content/site";
import { PixelAssemble } from "../PixelAssemble";
import { PixelField } from "../PixelField";
import { useIntro } from "../Providers";
import { Reveal } from "../Reveal";

export function Hero() {
  const lenis = useLenis();
  const { ready } = useIntro();

  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col pt-20 pb-[clamp(88px,12vh,120px)] sm:pt-24">
      {/* Pixel field behind the whole hero: a thin strip over [data-pxband], plus
          the cursor's heat trail anywhere. Copy marked data-pxsafe stays clear. */}
      <PixelField variant="hero" className="absolute inset-0 z-0" />

      <div className="wrap relative z-10 order-1">
        <div className="mt-6 grid grid-cols-12 gap-x-6 sm:mt-8">
          <Reveal onLoad delay={0.6} className="col-span-12 sm:col-span-7 sm:col-start-6 lg:col-span-4 lg:col-start-9">
            <div data-pxsafe>
              <p className="max-w-[40ch] text-[15px] leading-[1.45] text-ink/80">{site.description}</p>
              <a
                href="#contact"
                onClick={(e) => {
                  const el = document.getElementById("contact");
                  if (!el || !lenis) return;
                  e.preventDefault();
                  lenis.scrollTo(el, { duration: 1.4 });
                }}
                className="meta group mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-5 text-paper transition-[background-color,transform] duration-200 hover:bg-tomato active:scale-[0.97]"
              >
                Start a project
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </a>
            </div>
          </Reveal>
        </div>
      </div>

      {/* the pixel strip sits centred in this gap */}
      <div aria-hidden data-pxband className="order-3 my-[clamp(16px,3vh,32px)] min-h-[18svh] flex-1 sm:order-2 sm:min-h-[18svh]" />

      <div className="wrap relative z-10 order-2 mt-8 sm:order-3 sm:mt-0">
        <h1 className="sr-only">Software and Intelligence: web, mobile and AI development studio</h1>
        {/* pixels fly in from the ribbon and snap into the headline */}
        <PixelAssemble
          start={ready}
          delay={0.35}
          className="text-[17.5vw] leading-[0.86] font-light tracking-[-0.055em] sm:text-[clamp(46px,12.4vw,224px)]"
        >
          <div aria-hidden className="flex items-baseline justify-between">
            <span data-pxsafe>Software</span>
            <span data-pxsafe className="font-serif text-[0.62em] italic tracking-normal text-tomato sm:hidden">&amp;</span>
          </div>
          <div aria-hidden className="flex items-baseline sm:justify-between sm:gap-[0.15em]">
            <span data-pxsafe className="hidden font-serif text-[0.62em] leading-none italic tracking-normal text-tomato sm:inline sm:translate-y-[0.08em]">
              &amp;
            </span>
            <span data-pxsafe>Intelligence</span>
          </div>
        </PixelAssemble>
      </div>
    </section>
  );
}
