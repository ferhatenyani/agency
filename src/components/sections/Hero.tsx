"use client";

import { useLenis } from "lenis/react";
import { site } from "@/content/site";
import { Reveal, RevealLines } from "../Reveal";

export function Hero() {
  const lenis = useLenis();

  return (
    <section id="top" className="relative flex min-h-[86svh] flex-col justify-end pt-28 pb-[clamp(28px,5vh,56px)]">
      <div className="wrap">
        {/* Intro block, offset right like 14islands */}
        <div className="mb-[clamp(40px,9vh,112px)] grid grid-cols-12 gap-x-6">
          <Reveal onLoad delay={0.55} className="col-span-12 sm:col-span-8 sm:col-start-5 lg:col-span-4 lg:col-start-7">
            <p className="meta text-mute">{site.tagline}</p>
            <p className="meta mt-1 max-w-[36ch]">
              We design and build web platforms, mobile apps and AI products for teams that want
              to ship.
            </p>
            <a
              href="#contact"
              onClick={(e) => {
                const el = document.getElementById("contact");
                if (!el || !lenis) return;
                e.preventDefault();
                lenis.scrollTo(el, { duration: 1.4 });
              }}
              className="meta group mt-5 inline-flex items-center gap-2 border-b border-ink pb-0.5 hover:border-accent hover:text-accent"
            >
              Start a project
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </a>
          </Reveal>

          {/* Detroit-style stacked service line */}
          <Reveal onLoad delay={0.7} className="col-span-12 mt-8 sm:mt-0 lg:col-span-2 lg:col-start-11">
            <p className="meta font-medium lg:text-right">
              Web.
              <br />
              Mobile.
              <br />
              AI.
            </p>
          </Reveal>
        </div>

        {/* Split headline with the dropped serif ampersand */}
        <h1 className="sr-only">Software and Intelligence: web, mobile and AI development studio</h1>
        <RevealLines
          onLoad
          delay={0.15}
          stagger={0.12}
          className="text-[17vw] leading-[0.9] font-light tracking-[-0.05em] sm:text-[clamp(46px,12.4vw,224px)]"
          lines={[
            <span key="l1" aria-hidden>
              Software
            </span>,
            <span
              key="l2"
              aria-hidden
              className="flex flex-col items-start sm:flex-row sm:items-baseline sm:justify-between sm:gap-[0.15em]"
            >
              <span className="font-serif text-[0.62em] leading-[1.1] italic tracking-normal text-mute sm:translate-y-[0.08em] sm:leading-none">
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
