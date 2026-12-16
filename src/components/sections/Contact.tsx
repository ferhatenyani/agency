"use client";

import { useLenis } from "lenis/react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { colors, pixelField, site, type ColorKey } from "@/content/site";
import { useI18n } from "@/i18n/I18nProvider";
import { openCookieSettings } from "../CookieConsent";
import { PixelField } from "../PixelField";
import { PixelSkyline } from "../PixelSkyline";
import { SectionLabel } from "../SectionLabel";
import { Reveal, RevealLines } from "../Reveal";
import { ContactForm } from "./ContactForm";

const FOOT_LINK =
  "flex min-h-11 items-center gap-1.5 text-[16px] transition-colors duration-200 hover:text-lime md:inline-flex";

// navy disappears on the night background, so the band skips it
const NIGHT_BANDS = pixelField.bands.slice(1);

/**
 * Opens a Gmail draft addressed to us: the Gmail app on phones, Gmail on the web
 * elsewhere. If the app is not installed, phones fall back to Gmail on the web
 * (Android via the intent's fallback URL, iOS when the page was never left).
 * The link keeps its mailto: href for copy / open-in-new-tab.
 */
function openGmail(to: string) {
  const ua = navigator.userAgent;
  const web = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}`;
  if (/android/i.test(ua)) {
    window.location.href = `intent://co?to=${encodeURIComponent(to)}#Intent;scheme=googlegmail;package=com.google.android.gm;S.browser_fallback_url=${encodeURIComponent(web)};end`;
  } else if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) {
    const left = () => window.clearTimeout(fallback);
    const fallback = window.setTimeout(() => {
      document.removeEventListener("visibilitychange", left);
      window.location.href = web;
    }, 1500);
    document.addEventListener("visibilitychange", left, { once: true });
    window.location.href = `googlegmail:///co?to=${encodeURIComponent(to)}`;
  } else {
    window.open(web, "_blank", "noopener");
  }
}

export function Contact() {
  const lenis = useLenis();
  const { t } = useI18n();
  const [tint, setTint] = useState<ColorKey | null>(null);
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  // corners flatten as the footer slides up over the page
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const radius = useTransform(scrollYProgress, [0, 1], [48, 0]);

  return (
    <motion.footer
      ref={ref}
      style={still ? undefined : { borderTopLeftRadius: radius, borderTopRightRadius: radius }}
      className="relative z-10 bg-night text-night-ink"
    >
      <section id="contact" className="section pb-[clamp(40px,5vw,72px)]">
        <div className="wrap">
          <SectionLabel index="04" label={t.contact.label} color="lime" dark className="mb-[clamp(40px,6vw,80px)] max-w-[420px]" />

          <RevealLines
            as="h2"
            stagger={0.1}
            className="text-[clamp(44px,7vw,120px)] leading-[0.9] font-light tracking-[-0.05em]"
            lines={[
              t.contact.line1,
              <em key="cta" className="font-serif tracking-[-0.02em] text-lime">
                {t.contact.line2}
              </em>,
            ]}
          />

          <div className="mt-[clamp(40px,5vw,72px)] grid grid-cols-12 gap-x-6 gap-y-10">
            <div className="col-span-12 lg:col-span-9">
              <p className="mb-4 flex items-center gap-3 text-[clamp(18px,1.6vw,22px)] text-lime">
                <span className="font-medium">{t.form.intro}</span>
                <span aria-hidden className="inline-block motion-safe:animate-bounce">↓</span>
                <span className="meta text-night-mute">{t.form.introHint}</span>
              </p>
              <ContactForm onTint={setTint} />
            </div>

            <Reveal className="col-span-12 lg:col-span-3 lg:pt-[3.25rem]">
              <p className="meta text-night-mute">{t.contact.orWrite}</p>
              <a
                href={`mailto:${site.email}`}
                onClick={(e) => {
                  e.preventDefault();
                  openGmail(site.email);
                }}
                className="group mt-2 inline-block text-[clamp(20px,1.8vw,26px)] leading-tight font-light tracking-[-0.02em]"
              >
                {site.email}
                <span className="mt-1 block h-px bg-night-ink/30 transition-colors duration-500 group-hover:bg-lime" />
              </a>
            </Reveal>
          </div>
        </div>

        {/* Pixel band picks up the colour of the last chosen need; it closes the form off from the footer */}
        <div className="my-[clamp(48px,6vw,88px)] h-[clamp(72px,9vw,128px)]">
          <PixelField variant="band" tint={tint ? colors[tint] : null} seed={21} bands={NIGHT_BANDS} />
        </div>

        <div className="wrap">
          {/* Footer index: four short columns, every link a 44px target */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-6 border-t border-night-line pt-5 md:grid-cols-4">
            <div>
              <p className="meta text-night-mute">{t.contact.studio}</p>
              <p className="mt-2 text-[16px] leading-[1.5]">
                {t.site.city}
                <br />
                {t.common.est} {site.founded}
              </p>
            </div>
            <div>
              <p className="meta text-night-mute">{t.contact.follow}</p>
              <ul className="mt-1 flex flex-wrap gap-x-5">
                {site.socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} className={FOOT_LINK}>
                      {s.label} <span aria-hidden>↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="meta text-night-mute">{t.contact.siteLinks}</p>
              <ul className="mt-1 flex flex-wrap gap-x-5">
                <li>
                  <a href="#" className={FOOT_LINK}>
                    {t.contact.privacy}
                  </a>
                </li>
                <li>
                  <button type="button" onClick={openCookieSettings} className={FOOT_LINK}>
                    {t.contact.cookieSettings}
                  </button>
                </li>
              </ul>
            </div>
            <div className="md:text-end">
              <p className="meta text-night-mute">© {site.legalName}</p>
              <a
                href="#top"
                onClick={(e) => {
                  if (!lenis) return;
                  e.preventDefault();
                  lenis.scrollTo(0, { duration: 1.8 });
                }}
                className={`${FOOT_LINK} mt-1`}
              >
                {t.contact.backToTop} <span aria-hidden>↑</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Pixel city that keeps building itself; click to sort it into our services */}
      <PixelSkyline palette={NIGHT_BANDS} className="h-[clamp(140px,16vw,240px)]" />

      {/* Giant wordmark, cropped at the bottom (Drexler) */}
      <div aria-hidden className="-mt-[clamp(8px,3vw,40px)] overflow-hidden pb-28 sm:pb-24">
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
    </motion.footer>
  );
}
