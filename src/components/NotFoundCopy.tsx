"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/I18nProvider";

export function NotFoundCopy() {
  const { t } = useI18n();
  return (
    <div className="col-span-12 max-w-[440px] lg:col-span-5 lg:justify-self-end">
      <p className="meta text-mute">{t.notFound.label}</p>
      <h1 className="mt-4 text-[clamp(32px,3.4vw,48px)] leading-none font-light tracking-[-0.03em]">
        {t.notFound.title}
      </h1>
      <p className="mt-4 text-[16px] leading-[1.5] text-ink/75">{t.notFound.body}</p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <Link
          href="/"
          className="meta inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-5 text-paper transition-colors hover:bg-tomato"
        >
          <span aria-hidden>
            ←
          </span>
          {t.notFound.home}
        </Link>
        <Link
          href="/#work"
          className="meta inline-flex min-h-12 items-center rounded-full border border-ink/25 px-5 transition-colors hover:border-ink"
        >
          {t.notFound.work}
        </Link>
      </div>
    </div>
  );
}
