"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState } from "react";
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
 * Dverso-style cookie card: mono copy, black pill buttons with equal weight
 * for accept and reject, optional per-category preferences.
 */
export function CookieConsent() {
  const { ready } = useIntro();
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
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, y: 20, transition: { duration: 0.3 } }}
          className="fixed inset-x-3 bottom-[76px] z-[90] rounded-[18px] border border-line bg-paper p-4 text-ink shadow-[0_24px_60px_-20px_rgb(14_14_13/0.35)] sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[400px] sm:rounded-[20px] sm:p-5"
        >
          <h2 id={titleId} className="mb-2 font-pixel text-[19px] leading-none sm:mb-3 sm:text-[22px]">
            Cookie settings
          </h2>
          <p className="font-mono text-[11px] leading-[1.55] text-ink/80 sm:text-[12px] sm:leading-[1.6]">
            We use a few cookies to keep this site working and, with your consent, to understand
            how it is used. Choose what you are comfortable with. You can change this any time from
            the footer.
          </p>

          <AnimatePresence initial={false}>
            {prefsOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <ul className="mt-4 divide-y divide-line border-y border-line font-mono text-[12px] uppercase">
                  <Toggle label="Necessary" checked disabled />
                  <Toggle label="Analytics" checked={analytics} onChange={setAnalytics} />
                  <Toggle label="Marketing" checked={marketing} onChange={setMarketing} />
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-5">
            {prefsOpen ? (
              <PillButton onClick={() => save(analytics, marketing)}>Save choices</PillButton>
            ) : (
              <>
                <PillButton onClick={() => save(true, true)}>Accept all</PillButton>
                <PillButton onClick={() => save(false, false)}>Reject all</PillButton>
              </>
            )}
            <button
              type="button"
              onClick={() => setPrefsOpen((v) => !v)}
              className="ml-auto font-mono text-[12px] uppercase underline underline-offset-4 hover:text-accent"
            >
              {prefsOpen ? "Back" : "Preferences"}
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

function PillButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full bg-ink px-4 py-2 font-mono text-[12px] uppercase text-paper transition-colors duration-200 hover:bg-accent"
    >
      {children}
    </button>
  );
}

function Toggle({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (v: boolean) => void;
}) {
  return (
    <li>
      <label className="flex cursor-pointer items-center justify-between py-3 aria-disabled:cursor-default" aria-disabled={disabled}>
        <span>
          {label}
          {disabled && <span className="ml-2 text-mute">Always on</span>}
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
          className="relative h-5 w-9 rounded-full bg-paper-2 ring-1 ring-line transition-colors peer-checked:bg-ink peer-disabled:opacity-50 peer-focus-visible:outline-2 peer-focus-visible:outline-accent after:absolute after:top-0.5 after:left-0.5 after:h-4 after:w-4 after:rounded-full after:bg-paper after:shadow after:transition-transform peer-checked:after:translate-x-4"
        />
      </label>
    </li>
  );
}
