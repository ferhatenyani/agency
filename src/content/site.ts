// Everything editable about the studio lives here.
// Replace the placeholder values below with your real details.

export const site = {
  name: "agency", // wordmark, shown lowercase with a ® mark
  legalName: "Agency Studio",
  tagline: "Digital product studio",
  description:
    "We design and build web platforms, mobile apps and AI products for companies that want to ship.",
  email: "hello@agency.studio",
  city: "Worldwide",
  timeZone: "UTC", // IANA zone shown in the header clock, e.g. "Europe/Paris"
  founded: "2026",
  socials: [
    { label: "LinkedIn", href: "#" },
    { label: "GitHub", href: "#" },
    { label: "Instagram", href: "#" },
    { label: "X", href: "#" },
  ],
};

export const nav = [
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "process", label: "Process" },
  { id: "contact", label: "Contact" },
] as const;

export const services = [
  {
    index: "01",
    title: "Web",
    summary:
      "Marketing sites, SaaS platforms and internal tools. Fast, accessible and built to be maintained.",
    tags: ["Next.js", "React", "Headless CMS", "Design systems"],
  },
  {
    index: "02",
    title: "Mobile",
    summary:
      "Native and cross-platform apps for iOS and Android, from first prototype to store release.",
    tags: ["React Native", "Swift", "Kotlin", "App Store launch"],
  },
  {
    index: "03",
    title: "AI",
    summary:
      "Assistants, agents and automations wired into your product and data, with evaluation built in.",
    tags: ["LLM apps", "RAG", "Agents", "Automation"],
  },
];

export const process = [
  {
    index: "01",
    title: "Discover",
    body: "Workshops, audits and a clear scope. We agree on what success looks like before writing code.",
  },
  {
    index: "02",
    title: "Design",
    body: "Flows, prototypes and a design system, tested with real users early.",
  },
  {
    index: "03",
    title: "Build",
    body: "Weekly releases you can click through. No black box, no big-bang handover.",
  },
  {
    index: "04",
    title: "Scale",
    body: "Monitoring, iteration and support once you are live.",
  },
];

export const stack = [
  "Next.js",
  "React",
  "TypeScript",
  "React Native",
  "Swift",
  "Kotlin",
  "Node.js",
  "Python",
  "PostgreSQL",
  "OpenAI",
  "Anthropic",
  "Vercel",
  "AWS",
  "Figma",
];
