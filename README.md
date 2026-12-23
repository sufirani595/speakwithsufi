# SpeakWithSufi — speakwithsufi.com

Marketing site for Sufi Rani's live online English coaching (spoken English,
interview prep, public speaking, confidence, corporate/campus training).

## Stack

Single-file static site. No build step, no dependencies, no server code.

```
index.html          everything: markup, CSS, and a small hash-router SPA
robots.txt          crawl rules (AI crawlers explicitly allowed)
sitemap.xml         generated — see tools/build-sitemap.mjs
site.webmanifest    PWA/install metadata
tools/              build-sitemap.mjs
assets/img/         og-cover.svg (source for the social card)
assets/icons/       app icons (to be added)
.archive/           earlier downloads, git-ignored, safe to delete
```

## Run locally

```sh
python -m http.server 8000     # then open http://localhost:8000
```

`file://` also works — the router is hash-based, so there are no server-side
routes to configure.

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
`orgProgram`, `notFound`), writes HTML into `#app`, updates title/description/
canonical/OG tags, then `bind()` wires up the interactive parts.

Routes: `#/`, `#/programs`, `#/program/<slug>`, `#/organisations`,
`#/pricing`, `#/about`, `#/results`, `#/faq`, `#/contact`, `#/contact/<slug>`.
Anything else renders the 404 page and is served `noindex`.

Neither form POSTs anywhere — both compose a prefilled message and open
`wa.me/917667735034`. The number is the `WA` const; change it in one place.

### Structured data

A single JSON-LD `@graph` is built at runtime from the same arrays
(`EducationalOrganization` + `LocalBusiness`, `WebSite`, a `Course` per
program, and `FAQPage`). **FAQs and outcomes whose text still contains an
unfilled `[placeholder]` are filtered out**, so nothing like
"[Yes / No — confirm with Sufi]" is ever published as a real answer. Fill the
placeholders in and those entries appear in the schema automatically.

### Regenerating the sitemap

```sh
node tools/build-sitemap.mjs --hash    # current: 1 URL (see caveat)
node tools/build-sitemap.mjs           # after moving to real paths: 19 URLs
```

## Known limitation: hash routing caps SEO at one page

Search engines discard the `#fragment` of a URL, so `#/programs`,
`#/program/spoken-english` and every other route collapse into the single
URL `https://speakwithsufi.com/`. Consequences:

- Only the homepage can rank or be indexed. The 11 program pages cannot.
- A sitemap of hash URLs is ignored, which is why `--hash` emits only `/`.
- Shared links still work fine for humans; this is purely a crawler issue.

Fixing it means switching the router to the History API with real paths and
adding a host rewrite (`_redirects` on Netlify, `vercel.json`, or `.htaccess`)
so deep links serve `index.html`. The sitemap generator is already set up for
that. Worth doing before any serious SEO push.

## Content still to fill in

Placeholders are written in `[square brackets]` so they're greppable:

```sh
grep -no '\[₹ PRICE\]\|\[X\]\|\[X\.X\]\|\[DATE\]' index.html
```

- **Numbers** — `[X]` ×23 (program durations, students trained, interviews
  cracked, batch size, mock-interview counts, workshop hours), `[X.X]` rating
- **Pricing** — `[₹ PRICE]` ×7, `[DATE]` for next batch start
- **Policies** — class app (`[Zoom / Google Meet]`), kids age range,
  certificate yes/no, missed-class policy, class hours, reply time,
  proposal turnaround, non-India timings
- **About page** — Sufi's story (3 paragraphs), 3 qualification cards
- **Testimonials** — 6 placeholder quotes with `[Name]` and role
- **Images** — Sufi's portrait (1:1) and photo (4:5), 4 Instagram reels
  (9:16), 4 student-employer logos, 4 "trusted by" org logos

### Images referenced but not yet present

| Path | Needed for | Size |
|---|---|---|
| `assets/img/og-cover.jpg` | social share card | 1200×630 |
| `assets/icons/apple-touch-icon.png` | iOS home screen | 180×180 |
| `assets/icons/icon-192.png` | manifest | 192×192 |
| `assets/icons/icon-512.png` | manifest | 512×512 |
| `assets/icons/icon-512-maskable.png` | manifest (safe-zone padded) | 512×512 |

`assets/img/og-cover.svg` is the design source for the first one — export it
to JPG at 1200×630. Missing images degrade gracefully (no broken `<img>`
appears on the page), but social previews will have no picture until the JPG
exists. The browser tab favicon is an inline SVG and already works.

## Accessibility notes

Implemented: skip link, visible `:focus-visible` rings, `aria-current` on the
active nav item, `role="tablist"`/`tab`/`tabpanel` on the module stepper with
arrow-key roving focus, `role="radiogroup"` on both segmented controls,
`aria-pressed` toggle buttons for the audience chips, `aria-expanded` +
Escape-to-close + click-outside on the mobile menu, a polite live region
announcing route changes, inline form errors tied by `aria-describedby`, and
`prefers-reduced-motion` support.

Colour contrast: all 19 foreground/background pairs actually used in the
markup pass WCAG AA for normal text. Tightest are `--acc-t` on `--ink`
(4.64:1, nav hover) and `--lav` on `--ink2` (4.99:1, fact labels) — both have
little headroom, so darken the backgrounds rather than lightening those two if
the palette is ever adjusted.

Not yet verified: real screen-reader testing (NVDA/VoiceOver) and keyboard
testing in a real browser — the ARIA wiring above is verified by a headless
DOM test, which is not the same thing.

## Contact / links referenced in the site

WhatsApp +91 76677 35034 · [@eng_coach_sufi](https://www.instagram.com/eng_coach_sufi/)
· [LinkedIn](https://www.linkedin.com/in/sufi-rani-1343992b3) · hello@speakwithsufi.com
