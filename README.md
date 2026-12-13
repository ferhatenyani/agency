# Agency site

Next.js 16 (App Router, Turbopack, Cache Components) · React 19 · Tailwind CSS 4 · Motion · Lenis.

```bash
npm run dev     # http://localhost:3000
npm run build   # production build
npm run start   # serve the build
```

## Where to edit

| What | File |
| --- | --- |
| Studio name, email, city, time zone, socials, services, process, tools | `src/content/site.ts` |
| Projects (placeholders for now) | `src/content/projects.ts` |
| Colors, spacing, fonts | `src/app/globals.css` (tokens at the top), `src/app/layout.tsx` (fonts) |

### Adding a real project

1. Put the cover image in `public/work/` (about 1600×1200).
2. In `src/content/projects.ts`, fill in the entry, set `image: "/work/your-file.jpg"` and remove `placeholder: true`.
3. Add `href` when a case-study page exists.

### Changing the showreel

The site plays `public/showreel.mp4` (poster: `public/showreel.jpg`); replace both files to swap it.
Its source is in `reel/`: text, colors, timing and sound cues are in `reel/film.js`, the shot list in
`reel/docs/shotlist.md`. It is rendered with the `motion-reel` skill, not by the site's build.

## Structure

- `Loader` - pixel counter loading screen, plays once per browser session.
- `CookieConsent` - consent card with accept / reject / per-category choices, stored in `localStorage`; reopen it from the footer.
- `Navigation` - top bar (wordmark, studio clock, "Let's talk") and the floating pill nav with scroll-spy.
- `Reveal` - line-mask and fade-up reveal animations used across sections.
- `sections/` - Hero, Showreel, Services, Work, Process + tools marquee, Contact + footer.

All motion respects the visitor's reduced-motion setting.
