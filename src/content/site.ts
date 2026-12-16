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

// Signal colours. Keep in sync with the --c-* tokens in globals.css.
export const colors = {
  tomato: "#ff5436",
  sun: "#ffc92e",
  lime: "#c6f432",
  sky: "#39a7ff",
  mint: "#3ee0a0",
  ink: "#0e0e0d",
} as const;
export type ColorKey = keyof typeof colors;

// Pixel ribbon (hero + section bands). Order = band order across the ribbon.
export const pixelField = {
  bands: ["#15183a", "#2a44ff", "#ffc23d", "#e2552b", "#ff8ccf", "#d2f53c"], // navy, cobalt, sun, orange, pink, lime
  cell: { desktop: 16, mobile: 10 },
  speed: 0.00012, // drift speed of the wave
  cursorRadius: 120, // px, how far the cursor pushes pixels away
};

export const nav = [
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "process", label: "Process" },
  { id: "contact", label: "Contact" },
] as const;

type Step = { title: string; body: string };

export const services: {
  slug: string;
  index: string;
  title: string;
  color: ColorKey;
  summary: string;
  tags: string[];
  /** What the client sees, week by week. */
  client: Step[];
  /** What we do under the hood. Same order as the film. */
  tech: Step[];
}[] = [
  {
    slug: "web",
    index: "01",
    title: "Web",
    color: "sky",
    summary:
      "Marketing sites, SaaS platforms and internal tools. Fast, accessible and built to be maintained.",
    tags: ["Next.js", "React", "Headless CMS", "Design systems"],
    client: [
      { title: "Scope", body: "A workshop, an audit of what you have, and a written scope with the pages that matter." },
      { title: "Design", body: "A sitemap, then a design system and key pages you can click through." },
      { title: "Weekly releases", body: "A preview link every week. You review real pages, not slides." },
      { title: "Handover", body: "You edit content yourself in the CMS. The code lives in your repository." },
    ],
    tech: [
      { title: "Information architecture", body: "Routes and content types mapped before any layout, so the CMS schema follows the sitemap." },
      { title: "Design tokens", body: "Colour, type and spacing as tokens shared by design and code. Components are built once." },
      { title: "Next.js + headless CMS", body: "Server components fetch typed content. Pages are static by default and revalidate on publish." },
      { title: "CI on every push", body: "Type checks, tests, accessibility and performance budgets run before a preview deploy." },
      { title: "Quality", body: "Responsive from 320px, keyboard and screen-reader tested, contrast AA." },
    ],
  },
  {
    slug: "mobile",
    index: "02",
    title: "Mobile",
    color: "mint",
    summary:
      "Native and cross-platform apps for iOS and Android, from first prototype to store release.",
    tags: ["React Native", "Swift", "Kotlin", "App Store launch"],
    client: [
      { title: "Journeys", body: "We map the few journeys that matter most to your users, screen by screen." },
      { title: "Prototype", body: "A clickable prototype on your own phone within the first weeks." },
      { title: "Beta", body: "Builds sent to your testers through TestFlight and Play testing tracks." },
      { title: "Launch", body: "We prepare the store listings and handle review on both stores." },
    ],
    tech: [
      { title: "One codebase", body: "React Native for shared screens and logic. Swift and Kotlin modules where the platform needs them." },
      { title: "Offline first", body: "Actions are queued on the device and synced when the network returns. Push notifications included." },
      { title: "Device testing", body: "Automated runs across screen sizes and OS versions, plus hands-on testing on real devices." },
      { title: "Release pipeline", body: "Signed builds from CI, staged rollouts and crash reporting from day one." },
    ],
  },
  {
    slug: "ai",
    index: "03",
    title: "AI",
    color: "lime",
    summary:
      "Assistants, agents and automations wired into your product and data, with evaluation built in.",
    tags: ["LLM apps", "RAG", "Agents", "Automation"],
    client: [
      { title: "Find the use case", body: "We look at your team's repetitive work and pick the task worth automating first." },
      { title: "Prototype on your data", body: "A working assistant on a sample of your documents, so you judge real answers." },
      { title: "Human in the loop", body: "Anything that sends, pays or deletes waits for a person to approve it." },
      { title: "Production", body: "Rolled out to your team with monitoring, and improved from real usage." },
    ],
    tech: [
      { title: "Data pipeline", body: "Documents are split into chunks, embedded and stored in a vector index that stays in sync." },
      { title: "RAG with citations", body: "Answers are grounded in retrieved passages and cite the file and page they came from." },
      { title: "Agents and tools", body: "A plan, call, observe loop with tools exposed over MCP: your CRM, calendar or email." },
      { title: "Guardrails", body: "Personal data is redacted before it reaches a model. Risky actions need approval." },
      { title: "Evals and tracing", body: "A test set runs on every prompt change. Traces track latency and cost per request." },
    ],
  },
];

export const process = [
  {
    index: "01",
    title: "Discover",
    deliverable: "A written scope",
    body: "Workshops, audits and a clear scope. We agree on what success looks like before writing code.",
  },
  {
    index: "02",
    title: "Design",
    deliverable: "A clickable prototype",
    body: "Flows, prototypes and a design system, tested with real users early.",
  },
  {
    index: "03",
    title: "Build",
    deliverable: "A release every week",
    body: "Weekly releases you can click through. No black box, no big-bang handover.",
  },
  {
    index: "04",
    title: "Scale",
    deliverable: "A support plan",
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
