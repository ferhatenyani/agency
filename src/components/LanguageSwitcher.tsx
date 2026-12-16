"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { colors } from "@/content/site";
import { locales } from "@/i18n/config";
import { fmt, useI18n } from "@/i18n/I18nProvider";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Language switcher for the top bar. A fixed-width paper pill showing the
 * current language that opens a small night menu centred under it; each row
 * floods with its signal colour on hover. The lime dot pings while the site
 * follows the browser's language; picking another one is remembered.
 */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const { locale: current, auto, setLocale, t } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const locale = locales.find((l) => l.code === current) ?? locales[0];

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className={`pointer-events-auto relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={fmt(t.switcher.aria, { language: locale.label })}
        className={`group grid h-[38px] w-[120px] grid-cols-[6px_1fr_9px] items-center gap-2 rounded-full border px-3 text-[14px] backdrop-blur-md transition-colors duration-300 ${
          open
            ? "border-night bg-night text-night-ink"
            : "border-line bg-paper/85 text-ink hover:bg-ink hover:text-paper"
        }`}
      >
        {/* "Auto" signal: a lime dot with a soft ping while the detected locale is in use */}
        <span aria-hidden className="relative flex size-1.5">
          {auto && (
            <span className="absolute inset-0 animate-ping rounded-full bg-lime opacity-60 [animation-duration:2.4s]" />
          )}
          <span className="relative size-1.5 rounded-full bg-lime shadow-[0_0_0_1px_rgb(14_14_13/0.25)]" />
        </span>

        {/* Rolling label, same gesture as the "Let's talk" pill */}
        <span className="relative block h-[1.3em] overflow-hidden text-center leading-[1.3em]">
          <span lang={locale.code} className="block transition-transform duration-500 ease-out group-hover:-translate-y-full">
            {locale.label}
          </span>
          <span
            aria-hidden
            lang={locale.code}
            className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-out group-hover:translate-y-0"
          >
            {locale.label}
          </span>
        </span>

        <svg
          width="9"
          height="9"
          viewBox="0 0 10 10"
          fill="none"
          aria-hidden
          className={`transition-transform duration-500 ease-out ${open ? "rotate-180" : ""}`}
        >
          <path d="M1.5 3.5 5 7l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            role="dialog"
            data-roll-skip
            aria-label={t.switcher.menu}
            initial={{ clipPath: "inset(0 0 100% 0 round 10px)", x: "-50%", y: -4 }}
            animate={{ clipPath: "inset(0 0 0% 0 round 10px)", x: "-50%", y: 0 }}
            exit={{ clipPath: "inset(0 0 100% 0 round 10px)", x: "-50%", y: -4, transition: { duration: 0.3, ease: [0.7, 0, 0.84, 0] } }}
            transition={{ duration: 0.5, ease: EASE }}
            className="absolute left-1/2 top-[calc(100%+6px)] w-[120px] overflow-hidden rounded-[10px] border border-white/10 bg-night/95 p-1 text-night-ink shadow-[0_16px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur-xl"
          >
            <ul className="flex flex-col gap-px">
              {locales.map((l, i) => {
                const active = l.code === current;
                return (
                  <motion.li
                    key={l.code}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EASE, delay: 0.06 + i * 0.04 }}
                  >
                    <button
                      type="button"
                      lang={l.code}
                      aria-current={active ? "true" : undefined}
                      onClick={() => {
                        setLocale(l.code);
                        setOpen(false);
                      }}
                      style={{ "--fill": colors[l.color] } as React.CSSProperties}
                      className={`group/row relative block w-full overflow-hidden rounded-[6px] px-2 py-2 text-center text-[14px] leading-none transition-colors duration-300 hover:text-ink focus-visible:text-ink ${
                        active ? "text-night-ink" : "text-night-mute"
                      }`}
                    >
                      {/* Ink-drop fill rising from the bottom */}
                      <span
                        aria-hidden
                        className="absolute inset-0 translate-y-full rounded-[6px] bg-(--fill) transition-transform duration-500 ease-out group-hover/row:translate-y-0 group-focus-visible/row:translate-y-0"
                      />
                      <span className="relative">{l.label}</span>
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
