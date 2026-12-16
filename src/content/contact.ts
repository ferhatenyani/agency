import type { ColorKey } from "./site";

// Options for the contact form ("mad-lib" sentence form). Labels live in the
// dictionary under `form.needs` / `form.budgets`, keyed by these ids.
// Sending is not wired yet: see submitContact() in components/sections/ContactForm.tsx.

export const contactForm = {
  needs: [
    { id: "web", color: "sky" },
    { id: "platform", color: "sun" },
    { id: "mobile", color: "mint" },
    { id: "ai", color: "lime" },
    { id: "design", color: "tomato" },
  ] as const satisfies readonly { id: string; color: ColorKey }[],
  budgets: ["lt20", "20to50", "50to100", "gt100", "unsure"] as const,
};

export type NeedId = (typeof contactForm.needs)[number]["id"];
export type BudgetId = (typeof contactForm.budgets)[number];
