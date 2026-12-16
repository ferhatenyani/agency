// Locales the site ships in. Order = order in the language switcher.
// `color` is the switcher's hover fill.
export const locales = [
  { code: "en", label: "English", english: "English", color: "lime" },
  { code: "fr", label: "Français", english: "French", color: "sky" },
] as const;

export type Locale = (typeof locales)[number]["code"];

export const DEFAULT_LOCALE: Locale = "en";
/** localStorage key holding the visitor's explicit choice (absent = follow the browser). */
export const LOCALE_STORAGE_KEY = "locale";

const codes = locales.map((l) => l.code) as readonly string[];

/**
 * Browser languages we don't ship, sent to the locale their speakers most
 * likely read instead. Keys are lowercase BCP 47 tags (language-REGION).
 * Arabic as set in Algeria → French.
 */
export const LOCALE_ALIASES: Record<string, Locale> = {
  "ar-dz": "fr",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && codes.includes(value);
}

/**
 * Best supported locale for the browser's ordered language list. Each entry,
 * in the visitor's order of preference, matches by its primary subtag
 * ("fr-CA" → fr) or through LOCALE_ALIASES ("ar-DZ" → fr). No match: the default.
 */
export function matchLocale(languages: readonly string[]): Locale {
  for (const raw of languages) {
    const tag = raw.toLowerCase();
    const base = tag.split("-")[0];
    if (isLocale(base)) return base;
    if (Object.hasOwn(LOCALE_ALIASES, tag)) return LOCALE_ALIASES[tag];
  }
  return DEFAULT_LOCALE;
}

/**
 * Runs inline in <head>, before the first paint. Mirrors readSaved/matchLocale:
 * picks the locale, sets <html lang data-locale>, and if it is not the
 * server-rendered default, hides the page (`i18n-pending`) until React has
 * rendered that language, so the wrong language never flashes.
 */
export const localeBootScript = `(function(){try{
var L=${JSON.stringify(locales.map((l) => l.code))},A=${JSON.stringify(LOCALE_ALIASES)},D=${JSON.stringify(DEFAULT_LOCALE)};
var has=function(c){return L.indexOf(c)>-1};
var s=null;try{s=localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)})}catch(e){}
var pick=has(s)?s:null;
if(!pick){var n=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||D];
for(var i=0;i<n.length&&!pick;i++){var t=String(n[i]).toLowerCase(),b=t.split("-")[0];if(has(b))pick=b;else if(has(A[t]))pick=A[t]}}
pick=pick||D;var r=document.documentElement;
r.lang=pick;r.setAttribute("data-locale",pick);
if(pick!==D)r.classList.add("i18n-pending");
}catch(e){}})();`;
