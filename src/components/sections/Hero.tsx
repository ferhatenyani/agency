"use client";

import { useLenis } from "lenis/react";
import { site } from "@/content/site";
import { PixelCurtain } from "../pixels/PixelCurtain";
import { PixelMosaic } from "../pixels/PixelMosaic";
import { useIntro } from "../Providers";
import { Reveal, RevealLines } from "../Reveal";

export function Hero() {
  const lenis = useLenis();
  const { ready } = useIntro();

  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col pt-20 sm:pt-24">
      <div className="wrap">
        {/* Spread mono line (Wild) */}
        <Reveal onLoad delay={0.5}>
          <p className="meta grid grid-cols-2 gap-y-1 font-mono sm:grid-cols-4">
            <span>A product</span>
            <span className="text-right sm:text-center">studio for</span>
            <span className="sm:text-center">web, mobile</span>
            <span className="text-right">&amp; AI teams</span>
          </p>
        </Reveal>

        <div className="mt-6 grid grid-cols-12 gap-x-6 sm:mt-8">
          <Reveal onLoad delay={0.6} className="col-span-12 sm:col-span-7 sm:col-start-6 lg:col-span-4 lg:col-start-9">
            <p className="max-w-[40ch] text-[15px] leading-[1.45] text-ink/80">{site.description}</p>
            <a
              href="#contact"
              onClick={(e) => {
                const el = document.getElementById("contact");
                if (!el || !lenis) return;
                e.preventDefault();
                lenis.scrollTo(el, { duration: 1.4 });
              }}
              className="meta group mt-4 inline-flex items-center gap-2 border-b border-ink pb-0.5 hover:border-tomato hover:text-tomato"
            >
              Start a project
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </a>
          </Reveal>
        </div>
      </div>

      {/* Pixel mosaic: wipes in on load, out on scroll; hover lens, click ripple */}
      <div className="relative mt-[clamp(16px,3vh,32px)] min-h-[30svh] flex-1 sm:min-h-[24svh]">
        <PixelMosaic start={ready} className="absolute inset-0" />
      </div>

      <div className="wrap mt-[clamp(16px,3vh,32px)]">
        <h1 className="sr-only">Software and Intelligence: web, mobile and AI development studio</h1>
        <RevealLines
          onLoad
          delay={0.15}
          stagger={0.12}
          className="text-[17.5vw] leading-[0.86] font-light tracking-[-0.055em] sm:text-[clamp(46px,12.4vw,224px)]"
          lines={[
            <span key="l1" aria-hidden className="flex items-baseline justify-between">
              Software
              <span className="font-serif text-[0.62em] italic tracking-normal text-tomato sm:hidden">&amp;</span>
            </span>,
            <span key="l2" aria-hidden className="flex items-baseline sm:justify-between sm:gap-[0.15em]">
              <span className="hidden font-serif text-[0.62em] leading-none italic tracking-normal text-tomato sm:inline sm:translate-y-[0.08em]">
                &amp;
              </span>
              <span>Intelligence</span>
            </span>,
          ]}
        />
      </div>

      {/* Scroll-scrubbed pixel curtain down into the dark showreel band */}
      <div className="mt-[clamp(24px,4vh,48px)] h-[clamp(110px,14vw,220px)]">
        <PixelCurtain mode="cover" seed={3} />
      </div>
    </section>
  );
}
