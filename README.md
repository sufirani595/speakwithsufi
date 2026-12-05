# SpeakWithSufi — speakwithsufi.com

Marketing site for Sufi Rani's live online English coaching (spoken English,
interview prep, public speaking, confidence, corporate/campus training).

## Stack

Single-file static site. No build step, no dependencies.

- `index.html` — everything: markup, CSS, and a small hash-router SPA
- `assets/img/`, `assets/icons/` — image files (currently empty; page uses
  dashed `.ph` placeholder boxes)
- `.archive/` — earlier downloaded versions, git-ignored, safe to delete

## Run locally

```sh
python -m http.server 8000     # then open http://localhost:8000
```

Opening `index.html` directly via `file://` also works — the router is
hash-based, so there are no server-side routes to configure.

## Architecture

All content lives in JS data arrays near the top of the `<script>` block:

| Const | What it holds |
|---|---|
| `P`   | 8 individual programs (slug, name, hero, modules, outcomes) |
| `O`   | 3 organisation programs (topics, formats, outcomes) |
| `AUD` | 8 audience chips for the homepage "I am a…" selector |
| `faqs` | FAQ question/answer pairs |
| `quotes` | Testimonial attributions |

`route()` reads `location.hash`, picks a page function (`home`, `programs`,
`program`, `pricing`, `about`, `results`, `faq`, `contact`, `orgs`,
`orgProgram`), writes the HTML into `#app`, then `bind()` wires up the
interactive bits (audience chips, module accordion, both WhatsApp forms).

Routes: `#/`, `#/programs`, `#/program/<slug>`, `#/organisations`,
`#/pricing`, `#/about`, `#/results`, `#/faq`, `#/contact`, `#/contact/<slug>`

Both forms don't POST anywhere — they compose a prefilled message and open
`wa.me/917667735034`. Phone number is the `WA` const; change it in one place.

## Content still to fill in

Placeholders are written in `[square brackets]` so they're greppable:

```sh
grep -no '\[₹ PRICE\]\|\[X\]\|\[X\.X\]\|\[DATE\]' index.html
```

- **Numbers** — `[X]` ×23 (program durations, students trained, interviews
  cracked, batch size, mock-interview counts, workshop hours), `[X.X]` rating
- **Pricing** — `[₹ PRICE]` ×7 (1-on-1 and batch, per program page + pricing
  page + comparison table), `[DATE]` for next batch start
- **Policies** — class app (`[Zoom / Google Meet]`), kids age range,
  certificate yes/no, missed-class policy, class hours, reply time,
  proposal turnaround, non-India timings
- **About page** — Sufi's story (3 paragraphs), 3 qualification/experience
  cards, at-a-glance stats
- **Testimonials** — 6 placeholder quotes with `[Name]` and role
- **Images** — Sufi's portrait (1:1) and photo (4:5), 4 Instagram reels
  (9:16), 4 student-employer logos, 4 "trusted by" org logos

## Contact / links referenced in the site

WhatsApp +91 76677 35034 · [@eng_coach_sufi](https://www.instagram.com/eng_coach_sufi/)
· [LinkedIn](https://www.linkedin.com/in/sufi-rani-1343992b3) · hello@speakwithsufi.com
