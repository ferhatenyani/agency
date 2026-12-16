import type { ColorKey } from "./site";

// Copy and options for the contact form ("mad-lib" sentence form).
// Sending is not wired yet: see submitContact() in components/sections/ContactForm.tsx.

export const contactForm = {
  intro: "Fill in the blanks",
  introHint: "takes 1 minute",
  sheetLabel: "Project brief",
  sheetNumber: "No. 04",
  needs: [
    { id: "web", label: "a website", color: "sky" },
    { id: "platform", label: "a web platform", color: "sun" },
    { id: "mobile", label: "a mobile app", color: "mint" },
    { id: "ai", label: "an AI product", color: "lime" },
    { id: "design", label: "a design system", color: "tomato" },
  ] as { id: string; label: string; color: ColorKey }[],
  budgets: ["< 20k", "20 – 50k", "50 – 100k", "100k +", "Not sure yet"],
  submit: "Send it",
  sending: "Sending",
  success: {
    title: "Got it.",
    body: "We read every message and reply within two working days.",
  },
};
