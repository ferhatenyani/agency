# Services films: shot lists (v1, waiting for OK)

Three films, one per service row: **Web**, **Mobile**, **AI**. Same world as the section 2 reel
(`reel/film.js`): paper / night, Host Grotesk + Geist Mono, block-built interfaces (never a client's
product), giant words that break the layout, whips with both shots on screen. Silent, seamless loop.

Each film has its own accent, the colour of its service row: Web = sky `#39a7ff`, Mobile = mint
`#3ee0a0`, AI = lime `#c6f432`. The tomato dot from the main reel opens and closes every film.

This time the films go deeper on the technique: real file names, real commands, real checks.
No client names, no invented figures (no "99.9 %", no scores): progress shows as rings, bars and ticks.

**Outputs per film**
- `8x3` (2880x1080) and `9x16` (1080x1920): the video at the top of the service page, as in section 2.
- `1x1` hover clip: beats 0-12 (6 s), built to loop on its own, encoded at 480 px. This is the
  mini screen that follows the cursor over the service row.

120 bpm · 1 beat = 0.5 s · 60 fps

---

## Web · 20 s · 40 beats

| # | beats | shot | on screen | layout |
|---|-------|------|-----------|--------|
| 1 | 0-4 | Hook | a browser bar types `your-product.com`, the page snaps together from blocks | "Web" fills the height behind the window |
| 2 | 4-8 | Brief to sitemap | client sticky notes ("pricing", "sign up", "docs") fly into a sitemap tree | tree runs off the right edge |
| 3 | 8-12 | Design system | colour tokens, type scale `Aa`, spacing steps snap into a button and a card, which drop back into the hook's page (loop point) | tiles on a sky field |
| 4 | 12-18 | Build | `app/(site)/page.tsx` server component, a CMS schema; content flows from the schema into the page | code tilted over the giant word |
| 5 | 18-24 | Ship pipeline | branch → pull request → checks tick one by one (types, tests, accessibility, performance) → preview link → merge | rail across the full 8:3 width |
| 6 | 24-30 | Quality | the page reflows at three widths; a keyboard focus ring hops through the links; contrast checks turn green | three frames side by side |
| 7 | 30-36 | Handover | an editor changes a headline in the CMS, the live site updates; "Your code, your repo" | split screen |
| 8 | 36-40 | End | "Web" + agency wordmark, the dot returns to frame 0 | |

## Mobile · 20 s · 40 beats

| # | beats | shot | on screen | layout |
|---|-------|------|-----------|--------|
| 1 | 0-4 | Hook | a phone drops in on a spring, a thumb taps an app icon, the app opens from the icon | "Mobile" runs up the side |
| 2 | 4-8 | Journeys | a user journey map; each step becomes a wireframe screen linked by arrows | screens fan out |
| 3 | 8-12 | Prototype | the thumb swipes through the prototype; a sheet follows the finger and springs back into the hook's phone (loop point) | phone large, cropped by the frame |
| 4 | 12-18 | One codebase | React Native code splits into two phones, iOS and Android; a native module opens in Swift and in Kotlin | code centre, phones either side |
| 5 | 18-24 | Offline first | airplane mode on, actions queue up, signal back, the queue syncs with ticks; a push notification lands | queue as a mint stack |
| 6 | 24-30 | Device testing | a grid of phone sizes, each flips to pass; a beta build goes out to testers | grid bleeds off three sides |
| 7 | 30-36 | Store release | build → review → "Live on the App Store and Google Play"; a crash-free line climbs (no numbers) | release rail |
| 8 | 36-40 | End | "Mobile" + wordmark, dot loop | |

## AI · 24 s · 48 beats (the most technical)

| # | beats | shot | on screen | layout |
|---|-------|------|-----------|--------|
| 1 | 0-4 | Hook | a prompt "Summarise this contract" streams an answer token by token | "AI" fills the height |
| 2 | 4-8 | Find the use case | a team workflow; one manual step glows lime: "automate this" | workflow runs off the edge |
| 3 | 8-12 | Data | documents split into chunks, chunks become dots, dots settle into a vector index, which collapses back into the prompt box (loop point) | dot cloud |
| 4 | 12-18 | RAG | a question becomes a vector, the nearest chunks light up, the answer cites them `[1] [2]` | tilted page grid |
| 5 | 18-24 | Agent loop | plan → tool call over MCP (`crm.search`, `email.draft`, JSON visible) → observe → next step | loop drawn as a ring |
| 6 | 24-30 | Guardrails | personal data is masked; sending an email stops for a human "Approve" | approval card centre |
| 7 | 30-38 | Evals | a test set grid; prompt v2 turns three cells red (regression caught), v3 turns them green | grid bleeds off three sides |
| 8 | 38-44 | Production | a trace timeline (retrieve, model, tool spans), a cost line and a latency line, both flat | traces across 8:3 |
| 9 | 44-48 | End | "AI" + wordmark, dot loop | |

---

**Questions before building**
- Lengths: 20 s / 20 s / 24 s. Longer means more technical detail per film.
- The service pages show this video at the top, then the client process and the technical process as
  text, the stack and a link to the contact form.
