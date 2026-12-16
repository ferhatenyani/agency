"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { useI18n } from "@/i18n/I18nProvider";

function format(date: Date) {
  const time = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: site.timeZone,
  }).format(date);
  const zone =
    new Intl.DateTimeFormat("en-GB", { timeZone: site.timeZone, timeZoneName: "short" })
      .formatToParts(date)
      .find((p) => p.type === "timeZoneName")?.value ?? "";
  return `${time} ${zone}`;
}

/**
 * Studio clock ("WORLDWIDE 14:32 UTC"). The time is only read in the browser,
 * so the prerendered HTML shows a stable placeholder.
 */
export function LocalTime({ className }: { className?: string }) {
  const { t } = useI18n();
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setLabel(format(new Date()));
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 15_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  return (
    <span className={className}>
      {t.site.city}, <span className="tabular-nums">{label ?? "--:--"}</span>
    </span>
  );
}
