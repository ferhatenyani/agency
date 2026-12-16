import type { Dictionary } from "@/i18n/dictionaries";
import type { ColorKey } from "./site";

// Selected work. These are CONCEPT projects (invented clients) used until real
// case studies exist. Covers are rendered from the Remotion project in /video
// (`npm run render:covers` there), so they share the reel's look.
//
// To add a real project:
//   1. Put the cover image in /public/work/ (e.g. /public/work/acme.jpg, ~1600x1200).
//   2. Fill in the fields below (and its title/tags in each dictionary) and set `image` to "/work/acme.jpg".
//   3. Set `concept: false` (or remove it).

// Title and tags are translated: dictionary `work.projects[slug]`.
export type Project = {
  slug: keyof Dictionary["work"]["projects"];
  client: string;
  year: string;
  color: ColorKey;
  image?: string;
  href?: string;
  concept?: boolean;
};

export const projects: Project[] = [
  {
    slug: "halden",
    client: "Halden",
    year: "2026",
    color: "sky",
    image: "/work/halden.jpg",
    concept: true,
  },
  {
    slug: "orbit",
    client: "Orbit Run",
    year: "2026",
    color: "mint",
    image: "/work/orbit.jpg",
    concept: true,
  },
  {
    slug: "lumen",
    client: "Lumen",
    year: "2026",
    color: "lime",
    image: "/work/lumen.jpg",
    concept: true,
  },
  {
    slug: "fieldnote",
    client: "Fieldnote",
    year: "2026",
    color: "sun",
    image: "/work/fieldnote.jpg",
    concept: true,
  },
];
