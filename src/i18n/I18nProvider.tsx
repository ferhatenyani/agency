"use client";

import { flushSync } from "react-dom";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  isLocale,
  matchLocale,
  type Locale,
} from "./config";
import { dictionaries, type Dictionary } from "./dictionaries";
import { rollLocale } from "./roll";

/* ------------------------------------------------------------------
   Locale store (module scope, one per tab)
   - `detected`: what the browser's language settings ask for
   - `saved`: an explicit choice from the switcher, if any (wins)
------------------------------------------------------------------- */
type State = { locale: Locale; detected: Locale; auto: boolean };

const SERVER_STATE: State = { locale: DEFAULT_LOCALE, detected: DEFAULT_LOCALE, auto: true };

let state: State | null = null;
const listeners = new Set<() => void>();

function readSaved(): Locale | null {
  try {
    const v = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(v) ? v : null;
  } catch {
    return null;
  }
}

function detect(): Locale {
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  return matchLocale(langs);
}

function compute(): State {
  const saved = readSaved();
  const detected = detect();
  return { locale: saved ?? detected, detected, auto: saved === null };
}

function getState(): State {
  return (state ??= compute());
}

function emit(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Re-detect when the OS / browser language changes, or another tab picks one.
  const refresh = () => emit(compute());
  const onStorage = (e: StorageEvent) => {
    if (e.key === LOCALE_STORAGE_KEY) refresh();
  };
  if (listeners.size === 1) {
    window.addEventListener("languagechange", refresh);
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("languagechange", refresh);
      window.removeEventListener("storage", onStorage);
    }
  };
}

/** Pick a locale explicitly. Picking the browser's own language returns to "auto". */
function setLocale(locale: Locale) {
  const detected = getState().detected;
  try {
    if (locale === detected) window.localStorage.removeItem(LOCALE_STORAGE_KEY);
    else window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  emit({ locale, detected, auto: locale === detected });
}

/** setLocale with the line-mask roll: the visible copy rolls out, swaps, rolls in. */
function switchLocale(locale: Locale) {
  const current = getState().locale;
  if (locale === current) return;
  void rollLocale(dictionaries[current], dictionaries[locale], () => flushSync(() => setLocale(locale)));
}

/* ------------------------------------------------------------------
   Context
------------------------------------------------------------------- */
type I18n = {
  locale: Locale;
  /** The active dictionary. */
  t: Dictionary;
  /** The locale the browser asked for. */
  detected: Locale;
  /** true while following the browser (no explicit choice saved). */
  auto: boolean;
  /** Switch language, animating the visible copy. */
  setLocale: (locale: Locale) => void;
};

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  // Hydrates with the server's English, then re-renders with the browser's locale.
  const { locale, detected, auto } = useSyncExternalStore(subscribe, getState, () => SERVER_STATE);

  // Keep <html> in sync, and lift the boot script's cover once the page shows
  // the language it decided on.
  useIsoLayoutEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains("i18n-pending")) {
      // Still on the hydration (English) pass: leave the boot script's target alone.
      if (locale !== root.dataset.locale) return;
      root.classList.remove("i18n-pending");
    }
    root.lang = locale;
    root.dataset.locale = locale;
  }, [locale]);

  const value = useMemo<I18n>(
    () => ({ locale, t: dictionaries[locale], detected, auto, setLocale: switchLocale }),
    [locale, detected, auto],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}

/** Fills `{name}` placeholders: fmt("Hi {name}", { name: "Ana" }). */
export function fmt(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}
