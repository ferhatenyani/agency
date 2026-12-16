"use client";

import { useI18n } from "@/i18n/I18nProvider";

export function SkipLink() {
  const { t } = useI18n();
  return (
    <a
      href="#main"
      className="fixed top-3 start-3 z-[100] -translate-y-24 rounded-full bg-ink px-5 py-3 text-[15px] text-paper focus:translate-y-0"
    >
      {t.common.skipToContent}
    </a>
  );
}
