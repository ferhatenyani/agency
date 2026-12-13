import { Easing } from "remotion";
import { loadFont as loadHost } from "@remotion/google-fonts/HostGrotesk";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadMono } from "@remotion/google-fonts/GeistMono";

// Mirrors the site tokens in ../src/app/globals.css
export const C = {
  paper: "#efeeea",
  paper2: "#e6e5e0",
  ink: "#0e0e0d",
  mute: "#8b8a85",
  night: "#0c0c0b",
  orange: "#e2552b",
  cobalt: "#2a44ff",
  lime: "#d2f53c",
  pink: "#ff8ccf",
  sun: "#ffc23d",
  navy: "#15183a",
} as const;
export type ColorName = keyof typeof C;

export const sans = loadHost("normal", { weights: ["300", "400", "500"], subsets: ["latin"] }).fontFamily;
export const serif = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const mono = loadMono("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const SNAP = Easing.bezier(0.7, 0, 0.2, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Project = {
  slug: string;
  client: string;
  title: string;
  tags: string[];
  bg: ColorName;
  fg: ColorName;
};

export const PROJECTS: Project[] = [
  { slug: "halden", client: "Halden", title: "Banking platform for small businesses", tags: ["Web", "Design system"], bg: "cobalt", fg: "paper" },
  { slug: "orbit", client: "Orbit Run", title: "Training app for trail runners", tags: ["iOS", "Android"], bg: "pink", fg: "navy" },
  { slug: "lumen", client: "Lumen", title: "Research assistant for legal teams", tags: ["AI", "Web"], bg: "lime", fg: "navy" },
  { slug: "fieldnote", client: "Fieldnote", title: "Ops dashboard for a logistics fleet", tags: ["Web", "Automation"], bg: "sun", fg: "navy" },
];
