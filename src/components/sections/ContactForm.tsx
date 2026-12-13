"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { contactForm } from "@/content/contact";
import { colors, type ColorKey } from "@/content/site";

const EASE = [0.22, 1, 0.36, 1] as const;

export type ContactPayload = {
  name: string;
  company: string;
  email: string;
  needs: string[];
  budget: string | null;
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

const onDark = (c: ColorKey) => c === "cobalt" || c === "navy" || c === "orange";

/** "Mad-lib" sentence form: the form reads like a message you'd write anyway. */
export function ContactForm({ onTint }: { onTint?: (c: ColorKey | null) => void }) {
  const [data, setData] = useState<ContactPayload>({
    name: "",
    company: "",
    email: "",
    needs: [],
    budget: null,
    details: "",
  });
  const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "needs", string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const lastNeed = contactForm.needs.find((n) => n.id === data.needs[data.needs.length - 1]);
  const tint: ColorKey = lastNeed?.color ?? "lime";

  const set = <K extends keyof ContactPayload>(k: K, v: ContactPayload[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  const toggleNeed = (id: string) => {
    const needs = data.needs.includes(id) ? data.needs.filter((n) => n !== id) : [...data.needs, id];
    set("needs", needs);
    const last = contactForm.needs.find((n) => n.id === needs[needs.length - 1]);
    onTint?.(last?.color ?? null);
    if (needs.length) setErrors((e) => ({ ...e, needs: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!data.name.trim()) next.name = "Your name";
    if (!/^\S+@\S+\.\S+$/.test(data.email)) next.email = "A valid email";
    if (!data.needs.length) next.needs = "Pick at least one";
    setErrors(next);
    if (Object.keys(next).length) return;
    setStatus("sending");
    const res = await submitContact(data);
    setStatus(res.ok ? "sent" : "idle");
  };

  const field =
    "mx-[0.15em] inline-block min-w-[5ch] max-w-full border-b-2 border-night-line bg-transparent px-[0.1em] align-baseline text-night-ink outline-none transition-colors duration-300 [field-sizing:content] placeholder:text-night-mute/70 focus:border-[var(--tint)]";

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {status === "sent" ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
            className="py-[clamp(24px,6vw,80px)]"
            role="status"
          >
            <p className="text-[clamp(56px,9vw,150px)] leading-[0.9] font-light tracking-[-0.05em]" style={{ color: colors[tint] }}>
              {contactForm.success.title}
            </p>
            <p className="mt-6 max-w-[38ch] text-[18px] text-night-ink/80">{contactForm.success.body}</p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={submit}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.4 } }}
            style={{ "--tint": colors[tint] } as React.CSSProperties}
            className="text-[clamp(26px,4vw,60px)] leading-[1.5] font-light tracking-[-0.025em]"
          >
            <p className="text-night-ink">
              Hi, I&apos;m
              <label className="sr-only" htmlFor="cf-name">Name</label>
              <input
                id="cf-name"
                className={field}
                placeholder="your name"
                autoComplete="name"
                value={data.name}
                onChange={(e) => set("name", e.target.value)}
                aria-invalid={!!errors.name}
              />
              from
              <label className="sr-only" htmlFor="cf-company">Company</label>
              <input
                id="cf-company"
                className={field}
                placeholder="company"
                autoComplete="organization"
                value={data.company}
                onChange={(e) => set("company", e.target.value)}
              />
              .
            </p>

            <fieldset className="mt-3 text-night-ink">
              <legend className="mb-1 sm:float-left sm:mr-3 sm:mb-0">We need</legend>
              <div className="flex flex-wrap gap-2 pt-[0.3em] sm:gap-2.5">
                {contactForm.needs.map((n) => {
                  const on = data.needs.includes(n.id);
                  return (
                    <button
                      key={n.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleNeed(n.id)}
                      className="group/chip relative min-h-12 overflow-hidden rounded-full border-2 px-[0.7em] text-[clamp(18px,2.2vw,30px)] leading-none transition-[border-color,color,scale] duration-300 active:scale-95"
                      style={{
                        borderColor: on ? colors[n.color] : "var(--night-line)",
                        color: on ? (onDark(n.color) ? "var(--night-ink)" : "var(--night)") : undefined,
                      }}
                    >
                      <span
                        aria-hidden
                        className="absolute inset-0 origin-bottom transition-transform duration-500 ease-[var(--ease-out)]"
                        style={{ background: colors[n.color], scale: on ? "1 1" : "1 0" }}
                      />
                      <span className="relative flex items-center gap-2">
                        <span
                          aria-hidden
                          className="h-2 w-2 transition-transform duration-300"
                          style={{ background: colors[n.color], scale: on ? 0 : 1 }}
                        />
                        {n.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.needs && <p className="meta mt-2 text-orange">{errors.needs}</p>}
            </fieldset>

            <fieldset className="mt-5 text-night-ink">
              <legend className="mb-1 sm:float-left sm:mr-3 sm:mb-0">with a budget of</legend>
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
                        on ? "border-night-ink bg-night-ink text-night" : "border-night-line text-night-ink/80 hover:border-night-ink/50"
                      }`}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <p className="mt-5 text-night-ink">
              Reach me at
              <label className="sr-only" htmlFor="cf-email">Email</label>
              <input
                id="cf-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                className={`${field} min-w-[9ch]`}
                placeholder="you@company.com"
                value={data.email}
                onChange={(e) => set("email", e.target.value)}
                aria-invalid={!!errors.email}
              />
              .
            </p>
            {(errors.name || errors.email) && (
              <p className="meta mt-1 text-orange">Missing: {[errors.name, errors.email].filter(Boolean).join(", ")}</p>
            )}

            <label className="mt-6 block">
              <span className="meta text-night-mute">Anything else? (optional)</span>
              <textarea
                rows={3}
                value={data.details}
                onChange={(e) => set("details", e.target.value)}
                placeholder="Timeline, links, the problem you are solving…"
                className="mt-2 block w-full resize-none rounded-[6px] border border-night-line bg-night-2 p-4 text-[16px] leading-[1.5] tracking-normal text-night-ink outline-none transition-colors placeholder:text-night-mute focus:border-[var(--tint)]"
              />
            </label>

            <button
              type="submit"
              disabled={status === "sending"}
              className="group/send relative mt-8 flex w-full items-center justify-between overflow-hidden rounded-full py-2 pr-2 pl-[0.8em] text-left text-[clamp(32px,5vw,72px)] leading-none font-light tracking-[-0.04em] text-navy transition-transform duration-300 active:scale-[0.98] sm:w-auto sm:min-w-[min(560px,100%)]"
              style={{ background: colors[tint] === colors.cobalt ? colors.lime : colors[tint] }}
            >
              <span
                aria-hidden
                className="absolute inset-0 origin-left scale-x-0 bg-night-ink transition-transform duration-500 ease-[var(--ease-out)] group-hover/send:scale-x-100"
              />
              <span className="relative py-[0.2em]">
                {status === "sending" ? `${contactForm.sending}…` : contactForm.submit}
              </span>
              <span className="relative flex aspect-square h-[1.4em] items-center justify-center rounded-full bg-navy text-night-ink">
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
  );
}
