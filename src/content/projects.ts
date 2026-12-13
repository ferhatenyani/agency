// Selected work. Each entry is a placeholder until real projects are added.
//
// To add a real project:
//   1. Put the cover image in /public/work/ (e.g. /public/work/acme.jpg, ~1600x1200).
//   2. Fill in the fields below and set `image` to "/work/acme.jpg".
//   3. Remove `placeholder: true`.

export type Project = {
  slug: string;
  client: string;
  title: string;
  year: string;
  tags: string[];
  image?: string;
  href?: string;
  placeholder?: boolean;
};

export const projects: Project[] = [
  {
    slug: "project-01",
    client: "Client name",
    title: "Web platform",
    year: "2026",
    tags: ["Web", "Design system"],
    placeholder: true,
  },
  {
    slug: "project-02",
    client: "Client name",
    title: "Mobile app",
    year: "2026",
    tags: ["Mobile", "iOS", "Android"],
    placeholder: true,
  },
  {
    slug: "project-03",
    client: "Client name",
    title: "AI assistant",
    year: "2026",
    tags: ["AI", "Web"],
    placeholder: true,
  },
  {
    slug: "project-04",
    client: "Client name",
    title: "Internal tool",
    year: "2026",
    tags: ["Web", "Automation"],
    placeholder: true,
  },
];
