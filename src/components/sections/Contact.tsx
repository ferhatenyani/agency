"use client";

import { useLenis } from "lenis/react";
import { site } from "@/content/site";
import { openCookieSettings } from "../CookieConsent";
import { LocalTime } from "../LocalTime";
import { Reveal, RevealLines } from "../Reveal";

export function Contact() {
  const lenis = useLenis();

  return (
    <footer className="bg-night text-night-ink">
      <section id="contact" className="section">
        <div className="wrap">
          <Reveal>
            <p className="meta mb-[clamp(40px,6vw,80px)] text-night-mute">(04) Contact</p>
          </Reveal>

          <RevealLines
            as="h2"
            stagger={0.1}
            className="text-[clamp(52px,9.6vw,168px)] leading-[0.9] font-light tracking-[-0.05em]"
            lines={[
              "Have a project",
              "in mind?",
              <em key="cta" className="font-serif tracking-[-0.02em] text-accent">
                Let&apos;s build it.
              </em>,
            ]}
          />

          <div className="mt-[clamp(56px,8vw,112px)] grid grid-cols-12 gap-x-6 gap-y-10">
            <Reveal className="col-span-12 lg:col-span-7">
              <a
                href={`mailto:${site.email}`}
                className="group inline-block text-[clamp(26px,3.6vw,56px)] leading-none font-light tracking-[-0.03em]"
              >
                {site.email}
                <span className="mt-2 block h-px origin-left bg-night-ink/30 transition-transform duration-500 group-hover:bg-accent" />
              </a>
              <div className="mt-8">
                <a
                  href={`mailto:${site.email}?subject=New%20project`}
                  className="inline-flex items-center gap-3 rounded-full bg-night-ink py-2 pr-2 pl-5 text-[15px] text-night transition-colors duration-300 hover:bg-accent hover:text-night-ink"
                >
                  Start a project
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-night text-night-ink">
                    <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden>
                      <path d="M1 7h12M8 2l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                  </span>
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="col-span-6 lg:col-span-2 lg:col-start-9">
              <p className="meta text-night-mute">Studio</p>
              <p className="meta mt-2">
                <LocalTime />
                <br />
                Est. {site.founded}
              </p>
            </Reveal>

            <Reveal delay={0.14} className="col-span-6 lg:col-span-2">
              <p className="meta text-night-mute">Follow</p>
              <ul className="meta mt-2 space-y-1">
                {site.socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} className="hover:text-accent">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <div className="wrap">
        <div className="meta flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-night-line py-5 text-night-mute">
          <span>© {site.legalName}</span>
          <div className="flex gap-5">
            <a href="#" className="hover:text-night-ink">
              Privacy
            </a>
            <button type="button" onClick={openCookieSettings} className="uppercase hover:text-night-ink">
              Cookie settings
            </button>
            <a
              href="#top"
              onClick={(e) => {
                if (!lenis) return;
                e.preventDefault();
                lenis.scrollTo(0, { duration: 1.8 });
              }}
              className="hover:text-night-ink"
            >
              Back to top ↑
            </a>
          </div>
        </div>
      </div>

      {/* Giant wordmark, cropped at the bottom (Drexler) */}
      <div aria-hidden className="overflow-hidden pb-24 sm:pb-20">
        <RevealLines
          className="text-center text-[clamp(120px,30vw,520px)] leading-[0.78] font-light tracking-[-0.07em] text-night-ink select-none"
          lines={[
            <>
              {site.name}
              <span className="align-top text-[0.18em] text-accent">®</span>
            </>,
          ]}
        />
      </div>
    </footer>
  );
}
