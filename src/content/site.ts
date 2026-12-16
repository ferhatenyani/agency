// Everything editable about the studio lives here. Translatable copy (taglines,
// service text, process steps…) lives in src/i18n/dictionaries/, keyed by the
// ids and slugs below.

export const site = {
  name: "agency", // wordmark, shown lowercase with a ® mark
  legalName: "Agency Studio",
  email: "hello@agency.studio",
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

// Section ids, in page order. Labels: dictionary `nav`.
export const nav = ["services", "work", "process", "contact"] as const;

// Services. Text: dictionary `services.items[slug]`.
export const services = [
  { slug: "web", index: "01", color: "sky" },
  { slug: "mobile", index: "02", color: "mint" },
  { slug: "ai", index: "03", color: "lime" },
] as const satisfies readonly { slug: string; index: string; color: ColorKey }[];
export type ServiceSlug = (typeof services)[number]["slug"];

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
