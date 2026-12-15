"use client";

import { useLenis } from "lenis/react";
import { site } from "@/content/site";
import { PixelField } from "../PixelField";
import { Reveal, RevealLines } from "../Reveal";

export function Hero() {
  const lenis = useLenis();

  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col pt-20 pb-[clamp(88px,12vh,120px)] sm:pt-24">
      <div className="wrap order-1">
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
              className="meta group mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-5 text-paper transition-[background-color,transform] duration-200 hover:bg-tomato active:scale-[0.97]"
            >
              Start a project
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </a>
          </Reveal>
        </div>
      </div>

      {/* Full-bleed pixel ribbon: static, reacts only to hover (push + trail) and press (ripple) */}
      <div className="relative order-3 my-[clamp(16px,3vh,32px)] min-h-[18svh] flex-1 sm:order-2 sm:min-h-[20svh]">
        <PixelField variant="hero" className="absolute inset-0" />
      </div>

      <div className="wrap order-2 mt-8 sm:order-3 sm:mt-0">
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
    </section>
  );
}
