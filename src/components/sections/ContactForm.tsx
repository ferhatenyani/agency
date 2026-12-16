"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { contactForm, type BudgetId, type NeedId } from "@/content/contact";
import { colors, type ColorKey } from "@/content/site";
import { useI18n } from "@/i18n/I18nProvider";

const EASE = [0.22, 1, 0.36, 1] as const;

export type ContactPayload = {
  name: string;
  company: string;
  email: string;
  needs: NeedId[];
  budget: BudgetId | null;
  details: string;
};

/**
 * UI-only for now. Replace the body with a real call (e.g. a POST to
 * /api/contact that sends through Resend) and keep the return shape.
 */
async function submitContact(payload: ContactPayload): Promise<{ ok: boolean }> {
  void payload;
  await new Promise((r) => setTimeout(r, 1100));
  return { ok: true };
}

const onDark = (c: ColorKey) => c === "ink";

/** "Mad-lib" sentence form: the form reads like a message you'd write anyway. */
export function ContactForm({ onTint }: { onTint?: (c: ColorKey | null) => void }) {
  const { t } = useI18n();
  const [data, setData] = useState<ContactPayload>({
    name: "",
    company: "",
    email: "",
    needs: [],
    budget: null,
    details: "",
  });
  // Which checks failed; the messages are looked up at render so they follow the language.
  const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "needs", true>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const lastNeed = contactForm.needs.find((n) => n.id === data.needs[data.needs.length - 1]);
  const tint: ColorKey = lastNeed?.color ?? "lime";

  const set = <K extends keyof ContactPayload>(k: K, v: ContactPayload[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  const toggleNeed = (id: NeedId) => {
    const needs = data.needs.includes(id) ? data.needs.filter((n) => n !== id) : [...data.needs, id];
    set("needs", needs);
    const last = contactForm.needs.find((n) => n.id === needs[needs.length - 1]);
    onTint?.(last?.color ?? null);
    if (needs.length) setErrors((e) => ({ ...e, needs: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!data.name.trim()) next.name = true;
    if (!/^\S+@\S+\.\S+$/.test(data.email)) next.email = true;
    if (!data.needs.length) next.needs = true;
    setErrors(next);
    if (Object.keys(next).length) return;
    setStatus("sending");
    const res = await submitContact(data);
    setStatus(res.ok ? "sent" : "idle");
  };

  // Back to a blank brief for a new message; who you are (name, company, email) is kept.
  const another = () => {
    setData((d) => ({ ...d, needs: [], budget: null, details: "" }));
    setErrors({});
    onTint?.(null);
    setStatus("idle");
  };

  // Blanks read as blanks: tinted fill + dashed rule, highlighted once filled or focused
  const field =
    "mx-[0.15em] inline-block min-w-[5ch] max-w-full rounded-t-[0.12em] border-b-[3px] border-dashed border-ink/35 bg-ink/[0.06] px-[0.25em] align-baseline text-ink outline-none transition-[background-color,border-color] duration-300 [field-sizing:content] placeholder:font-serif placeholder:italic placeholder:tracking-normal placeholder:text-ink/45 hover:border-ink/60 focus:border-solid focus:border-ink focus:bg-[color-mix(in_srgb,var(--tint)_40%,transparent)] not-placeholder-shown:border-solid not-placeholder-shown:border-ink not-placeholder-shown:bg-[color-mix(in_srgb,var(--tint)_40%,transparent)] aria-invalid:border-[#c8321a]";

  const steps = [
    !!data.name.trim(),
    data.needs.length > 0,
    data.budget !== null,
    /^\S+@\S+\.\S+$/.test(data.email),
  ];
  const done = steps.filter(Boolean).length;

  return (
    <div
      className="relative overflow-hidden rounded-[clamp(16px,2vw,28px)] bg-paper text-ink shadow-[0_40px_90px_-30px_rgb(0_0_0/0.8)]"
      style={{ "--tint": colors[tint] } as React.CSSProperties}
    >
      {/* Ticket header: names the thing and shows how far along you are */}
      <div className="flex items-center justify-between gap-4 border-b border-line px-[clamp(20px,3vw,44px)] py-3 font-mono text-[12px] tracking-[0.06em] uppercase">
        <span className="flex items-center gap-2.5">
          <span aria-hidden className="h-2.5 w-2.5 transition-colors duration-500" style={{ background: colors[tint] }} />
          {t.form.sheetLabel} <span className="text-mute">· {t.form.sheetNumber}</span>
        </span>
        {status === "sent" ? (
          <span>{t.form.sent}</span>
        ) : (
          <span className="flex items-center gap-3">
            <span aria-hidden className="hidden gap-1 sm:flex">
              {steps.map((s, i) => (
                <span key={i} className={`h-1.5 w-5 transition-colors duration-300 ${s ? "bg-ink" : "bg-ink/15"}`} />
              ))}
            </span>
            <span>
              {done} / {steps.length}
            </span>
          </span>
        )}
      </div>

      <div className="px-[clamp(20px,3vw,44px)] pt-[clamp(20px,2.6vw,36px)] pb-[clamp(20px,3vw,44px)]">
      <AnimatePresence mode="wait" initial={false}>
        {status === "sent" ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.4 } }}
            className="py-[clamp(16px,4vw,56px)]"
            role="status"
          >
            <p className="text-[clamp(56px,9vw,150px)] leading-[0.9] font-light tracking-[-0.05em]">
              <span className="bg-[linear-gradient(transparent_58%,var(--tint)_58%,var(--tint)_92%,transparent_92%)] px-[0.05em]">
                {t.form.success.title}
              </span>
            </p>
            <p className="mt-6 max-w-[38ch] text-[18px] text-ink/75">{t.form.success.body}</p>
            <button
              type="button"
              onClick={another}
              className="group/again mt-8 flex min-h-11 items-center gap-3 rounded-full border border-ink/20 py-2 ps-5 pe-2 text-[17px] transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-paper active:scale-[0.98]"
            >
              {t.form.success.again}
              <span
                aria-hidden
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--tint)] text-ink transition-transform duration-500 ease-[var(--ease-out)] group-hover/again:-rotate-90"
              >
                ↺
              </span>
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={submit}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.4 } }}
            className="text-[clamp(24px,2.7vw,42px)] leading-[1.5] font-light tracking-[-0.025em]"
          >
            <p>
              {t.form.hi}
              <label className="sr-only" htmlFor="cf-name">{t.form.nameLabel}</label>
              <span className="relative inline-block max-w-full">
                <input
                  id="cf-name"
                  className={`${field} peer`}
                  placeholder={t.form.namePlaceholder}
                  autoComplete="name"
                  value={data.name}
                  onChange={(e) => set("name", e.target.value)}
                  aria-invalid={!!errors.name}
                />
                {/* Caret shows where to start; gone once you focus or type */}
                {!data.name && (
                  <span
                    aria-hidden
                    className="caret-blink pointer-events-none absolute top-[0.28em] bottom-[0.3em] start-[0.38em] w-[2px] bg-ink peer-focus:hidden"
                  />
                )}
              </span>
              {t.form.from}
              <label className="sr-only" htmlFor="cf-company">{t.form.companyLabel}</label>
              <input
                id="cf-company"
                className={field}
                placeholder={t.form.companyPlaceholder}
                autoComplete="organization"
                value={data.company}
                onChange={(e) => set("company", e.target.value)}
              />
              {t.form.end}
            </p>

            <fieldset className="mt-3">
              <legend className="mb-1 sm:float-start sm:me-3 sm:mb-0">{t.form.weNeed}</legend>
              <div className="flex flex-wrap gap-2 pt-[0.3em] sm:gap-2.5">
                {contactForm.needs.map((n) => {
                  const on = data.needs.includes(n.id);
                  return (
                    <button
                      key={n.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleNeed(n.id)}
                      className="group/chip relative min-h-12 overflow-hidden rounded-full border-2 pe-[0.75em] ps-[0.35em] text-[clamp(16px,1.5vw,22px)] leading-none transition-[border-color,color,scale] duration-300 active:scale-95"
                      style={{
                        borderColor: on ? colors[n.color] : "rgb(14 14 13 / 0.18)",
                        color: on && onDark(n.color) ? "var(--paper)" : "var(--ink)",
                      }}
                    >
                      <span
                        aria-hidden
                        className="absolute inset-0 origin-bottom transition-transform duration-500 ease-[var(--ease-out)]"
                        style={{ background: colors[n.color], scale: on ? "1 1" : "1 0" }}
                      />
                      <span className="relative flex items-center gap-2">
                        {/* "+" in the chip colour says "add me"; turns into × once picked */}
                        <span
                          aria-hidden
                          className="flex h-[1.5em] w-[1.5em] items-center justify-center rounded-full text-[0.9em] text-ink transition-transform duration-300"
                          style={{ background: colors[n.color], rotate: on ? "45deg" : "0deg" }}
                        >
                          +
                        </span>
                        {t.form.needs[n.id]}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.needs && <p className="meta mt-2 text-[#c8321a]">{t.form.errors.needs}</p>}
            </fieldset>

            <fieldset className="mt-5">
              <legend className="mb-1 sm:float-start sm:me-3 sm:mb-0">{t.form.budgetLegend}</legend>
              <div className="flex flex-wrap gap-2 pt-[0.4em]">
                {contactForm.budgets.map((b) => {
                  const on = data.budget === b;
                  return (
                    <button
                      key={b}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set("budget", on ? null : b)}
                      className={`min-h-11 rounded-full border px-4 font-mono text-[13px] uppercase transition-colors duration-300 ${
                        on ? "border-ink bg-ink text-paper" : "border-ink/20 text-ink/80 hover:border-ink/50"
                      }`}
                    >
                      {t.form.budgets[b]}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <p className="mt-5">
              {t.form.reachMe}
              <label className="sr-only" htmlFor="cf-email">{t.form.emailLabel}</label>
              <input
                id="cf-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                className={`${field} min-w-[9ch]`}
                placeholder={t.form.emailPlaceholder}
                value={data.email}
                onChange={(e) => set("email", e.target.value)}
                aria-invalid={!!errors.email}
              />
              {t.form.end}
            </p>
            {(errors.name || errors.email) && (
              <p className="meta mt-1 text-[#c8321a]">
                {t.form.missing}{" "}
                {[errors.name && t.form.errors.name, errors.email && t.form.errors.email].filter(Boolean).join(", ")}
              </p>
            )}

            <label className="mt-4 block">
              <span className="meta text-mute">{t.form.detailsLabel}</span>
              <textarea
                rows={2}
                value={data.details}
                onChange={(e) => set("details", e.target.value)}
                placeholder={t.form.detailsPlaceholder}
                className="mt-2 block min-h-20 w-full resize-none rounded-[8px] [field-sizing:content] border border-ink/15 bg-white/60 px-4 py-3 text-[16px] leading-[1.5] tracking-normal text-ink outline-none transition-colors placeholder:text-ink/45 hover:border-ink/35 focus:border-ink"
              />
            </label>

            <button
              type="submit"
              disabled={status === "sending"}
              className="group/send relative mt-5 flex w-full items-center justify-between overflow-hidden rounded-full py-2 pe-2 ps-[0.8em] text-start text-[clamp(26px,2.8vw,44px)] leading-none font-light tracking-[-0.04em] text-ink transition-transform duration-300 active:scale-[0.98] sm:w-auto sm:min-w-[min(560px,100%)]"
              style={{ background: colors[tint] }}
            >
              <span
                aria-hidden
                className="absolute inset-0 origin-left scale-x-0 bg-ink transition-transform duration-500 ease-[var(--ease-out)] group-hover/send:scale-x-100"
              />
              <span className="relative py-[0.2em] transition-colors duration-300 group-hover/send:text-paper">
                {status === "sending" ? `${t.form.sending}…` : t.form.submit}
              </span>
              <span className="relative flex aspect-square h-[1.4em] items-center justify-center rounded-full bg-ink text-paper transition-colors duration-300 group-hover/send:bg-[var(--tint)] group-hover/send:text-ink">
                <svg
                  width="0.5em"
                  height="0.5em"
                  viewBox="0 0 14 14"
                  aria-hidden
                  className={`transition-transform duration-500 ${status === "sending" ? "animate-spin" : "group-hover/send:-rotate-45"}`}
                >
                  <path d="M1 7h12M8 2l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </span>
            </button>
          </motion.form>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
