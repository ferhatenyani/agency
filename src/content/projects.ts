import type { ColorKey } from "./site";

// Selected work. These are CONCEPT projects (invented clients) used until real
// case studies exist. Covers are rendered from the Remotion project in /video
// (`npm run render:covers` there), so they share the reel's look.
//
// To add a real project:
//   1. Put the cover image in /public/work/ (e.g. /public/work/acme.jpg, ~1600x1200).
//   2. Fill in the fields below and set `image` to "/work/acme.jpg".
//   3. Set `concept: false` (or remove it).

export type Project = {
  slug: string;
  client: string;
  title: string;
  year: string;
  tags: string[];
  color: ColorKey;
  image?: string;
  href?: string;
  concept?: boolean;
};

export const projects: Project[] = [
  {
    slug: "halden",
    client: "Halden",
    title: "Banking platform for small businesses",
    year: "2026",
    tags: ["Web", "Design system"],
    color: "cobalt",
    image: "/work/halden.jpg",
    concept: true,
  },
  {
    slug: "orbit",
    client: "Orbit Run",
    title: "Training app for trail runners",
    year: "2026",
    tags: ["Mobile", "iOS", "Android"],
    color: "pink",
    image: "/work/orbit.jpg",
    concept: true,
  },
  {
    slug: "lumen",
    client: "Lumen",
    title: "Research assistant for legal teams",
    year: "2026",
    tags: ["AI", "Web"],
    color: "lime",
    image: "/work/lumen.jpg",
    concept: true,
  },
  {
    slug: "fieldnote",
    client: "Fieldnote",
    title: "Ops dashboard for a logistics fleet",
    year: "2026",
    tags: ["Web", "Automation"],
    color: "sun",
    image: "/work/fieldnote.jpg",
    concept: true,
  },
];
