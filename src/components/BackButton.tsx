"use client";

import { useI18n } from "@/i18n/I18nProvider";
import { usePageTransition } from "./PageTransition";

/** Returns to the previous page (scroll position is restored); falls back to the services section. */
export function BackButton() {
  const navigate = usePageTransition();
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => navigate(history.length > 1 ? { back: true } : { href: "/#services" })}
      aria-label={t.common.backAria}
      className="group flex items-center gap-2 rounded-full border border-line bg-paper/85 py-[7px] ps-3 pe-4 text-[15px] font-medium text-ink backdrop-blur-md transition-colors duration-300 hover:bg-ink hover:text-paper"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="transition-transform duration-300 group-hover:-translate-x-0.5">
        <path d="M13 7H1m5-5L1 7l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>{t.common.back}</span>
    </button>
  );
}
