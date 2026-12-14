"use client";

import { useLenis } from "lenis/react";
import { useState } from "react";
import { contactForm } from "@/content/contact";
import { colors, pixelField, site, type ColorKey } from "@/content/site";
import { openCookieSettings } from "../CookieConsent";
import { LocalTime } from "../LocalTime";
import { PixelField } from "../PixelField";
import { PixelSkyline } from "../PixelSkyline";
import { Reveal, RevealLines } from "../Reveal";
import { ContactForm } from "./ContactForm";

// navy disappears on the night background, so the band skips it
const NIGHT_BANDS = pixelField.bands.slice(1);

export function Contact() {
  const lenis = useLenis();
  const [tint, setTint] = useState<ColorKey | null>(null);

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
              <em key="cta" className="font-serif tracking-[-0.02em] text-lime">
                Let&apos;s build it.
              </em>,
            ]}
          />

        </div>

        {/* Pixel band picks up the colour of the last chosen need */}
        <div className="my-[clamp(40px,6vw,88px)] h-[clamp(72px,9vw,128px)]">
          <PixelField variant="band" tint={tint ? colors[tint] : null} seed={21} bands={NIGHT_BANDS} />
        </div>

        <div className="wrap">
          <div className="grid grid-cols-12 gap-x-6 gap-y-14">
            <div className="col-span-12 lg:col-span-9">
              <p className="meta mb-6 text-night-mute">{contactForm.intro}</p>
              <ContactForm onTint={setTint} />
            </div>

            <Reveal className="col-span-12 lg:col-span-3 lg:pt-12">
              <p className="meta text-night-mute">Or just write</p>
              <a
                href={`mailto:${site.email}`}
                className="group mt-2 inline-block text-[clamp(20px,1.8vw,26px)] leading-tight font-light tracking-[-0.02em]"
              >
                {site.email}
                <span className="mt-1 block h-px bg-night-ink/30 transition-colors duration-500 group-hover:bg-lime" />
              </a>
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

      {/* Pixel city that keeps building itself; click to sort it into our services */}
      <PixelSkyline palette={NIGHT_BANDS} className="h-[clamp(140px,16vw,240px)]" />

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
      <div aria-hidden className="overflow-hidden pb-28 sm:pb-24">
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
