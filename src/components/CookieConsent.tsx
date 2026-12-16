"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { useIntro } from "./Providers";

const STORAGE_KEY = "cookie-consent";
export const OPEN_COOKIE_SETTINGS = "open-cookie-settings";

type Consent = { necessary: true; analytics: boolean; marketing: boolean; date: string };

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS));
}

export function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Consent) : null;
  } catch {
    return null;
  }
}

/**
 * Compact cookie bar: one line, equal-weight No / OK, and preferences that
 * expand in place.
 */
export function CookieConsent() {
  const { ready } = useIntro();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const titleId = useId();

  // Show after the intro, only if nothing has been chosen yet.
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => {
      if (!readConsent()) setOpen(true);
    }, 1800);
    return () => window.clearTimeout(t);
  }, [ready]);

  // Footer "Cookie settings" link reopens the card.
  useEffect(() => {
    const reopen = () => {
      const saved = readConsent();
      setAnalytics(saved?.analytics ?? false);
      setMarketing(saved?.marketing ?? false);
      setPrefsOpen(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, reopen);
  }, []);

  const save = (a: boolean, m: boolean) => {
    const consent: Consent = { necessary: true, analytics: a, marketing: m, date: new Date().toISOString() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
    setOpen(false);
    setPrefsOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          role="dialog"
          aria-labelledby={titleId}
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: { type: "spring", bounce: 0, duration: 0.5 } }}
          exit={{ opacity: 0, y: 24, scale: 0.98, transition: { duration: 0.25 } }}
          className="fixed inset-x-3 bottom-[calc(max(12px,env(safe-area-inset-bottom))+76px)] z-[90] origin-bottom rounded-[18px] bg-night/95 p-2 ps-4 text-night-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.5)] backdrop-blur-xl sm:inset-x-auto sm:end-5 sm:bottom-5 sm:max-w-[480px]"
        >
          <h2 id={titleId} className={prefsOpen ? "pt-3 pb-1 text-[20px] font-light tracking-[-0.02em]" : "sr-only"}>
            {t.cookies.title}
          </h2>

          <AnimatePresence initial={false}>
            {prefsOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                className="overflow-hidden pe-2"
              >
                <p className="mt-1 text-[14px] leading-[1.5] text-night-ink/75">
                  {t.cookies.body}
                </p>
                <ul className="mt-3 divide-y divide-night-line border-y border-night-line font-mono text-[12px] uppercase">
                  <Toggle label={t.cookies.necessary} note={t.cookies.alwaysOn} checked disabled />
                  <Toggle label={t.cookies.analytics} checked={analytics} onChange={setAnalytics} />
                  <Toggle label={t.cookies.marketing} checked={marketing} onChange={setMarketing} />
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          <div className={`flex flex-wrap items-center gap-2 ${prefsOpen ? "mt-3 pb-1" : ""}`}>
            {!prefsOpen && (
              <p className="min-w-0 flex-1 text-[13px] leading-[1.35] text-night-ink/85">
                {t.cookies.short}{" "}
                <button
                  type="button"
                  onClick={() => setPrefsOpen(true)}
                  className="underline underline-offset-4 hover:text-lime"
                >
                  {t.cookies.choose}
                </button>
              </p>
            )}
            {prefsOpen ? (
              <>
                <button
                  type="button"
                  onClick={() => setPrefsOpen(false)}
                  className="min-h-11 px-3 font-mono text-[12px] uppercase underline underline-offset-4 hover:text-lime"
                >
                  {t.cookies.back}
                </button>
                <PillButton primary onClick={() => save(analytics, marketing)}>
                  {t.cookies.save}
                </PillButton>
              </>
            ) : (
              <>
                <PillButton onClick={() => save(false, false)}>{t.cookies.no}</PillButton>
                <PillButton primary onClick={() => save(true, true)}>
                  {t.cookies.ok}
                </PillButton>
              </>
            )}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

function PillButton({
  children,
  onClick,
  primary = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 rounded-full px-4 font-mono text-[12px] uppercase transition-[background-color,transform] duration-200 active:scale-[0.97] ${
        primary ? "bg-lime text-ink hover:bg-night-ink" : "border border-night-line hover:border-night-ink"
      }`}
    >
      {/* own box, so a language switch rolls the label and not the pill */}
      <span className="block">{children}</span>
    </button>
  );
}

function Toggle({
  label,
  note,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  note?: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (v: boolean) => void;
}) {
  return (
    <li>
      <label className="flex cursor-pointer items-center justify-between py-3 aria-disabled:cursor-default" aria-disabled={disabled}>
        <span>
          {label}
          {note && <span className="ms-2 text-night-mute">{note}</span>}
        </span>
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
        />
        <span
          aria-hidden
          className="relative h-5 w-9 rounded-full bg-night-2 ring-1 ring-night-line transition-colors peer-checked:bg-lime peer-disabled:opacity-50 peer-focus-visible:outline-2 peer-focus-visible:outline-accent after:absolute after:top-0.5 after:start-0.5 after:h-4 after:w-4 after:rounded-full after:bg-paper after:shadow after:transition-transform peer-checked:after:translate-x-4"
        />
      </label>
    </li>
  );
}
