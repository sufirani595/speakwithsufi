# SpeakWithSufi — speakwithsufi.com

Marketing site for Sufi Rani's live online English coaching (spoken English,
interview prep, public speaking, confidence, corporate/campus training).

## Stack

The source is one self-contained HTML file. The build turns it into 30 static
pages so that search engines and people with slow connections get real HTML,
not an empty shell waiting for JavaScript.

```
index.html              everything: markup, CSS, and the SPA router
robots.txt              crawl rules (AI crawlers explicitly allowed)
sitemap.xml             generated — 19 canonical URLs
site.webmanifest        PWA metadata
vercel.json             hosting config: clean URLs, caching, redirects
LAUNCH.md               the pre-launch checklist and what is still open
tools/build.mjs         prerenders every route into dist/
tools/build-sitemap.mjs regenerates sitemap.xml
tools/sw-template.js    service worker source (hashes injected at build time)
tools/serve.py          local dev server: no caching, SPA fallback
tools/configure.mjs     sets the Google Analytics / Search Console values
tools/test.mjs          test suite (needs: npm i -D jsdom)
assets/fonts/           self-hosted woff2 — no third-party font requests
assets/icons/           app icons and favicons, cut from the logo mark
assets/img/             logo variants, Sufi's photo, the social share card
dist/                   build output — git-ignored, regenerate with the build
```

## Running it locally

```bash
python tools/serve.py 8000          # http://localhost:8000
python tools/serve.py 8000 lan      # also reachable from your phone on the same WiFi
```

Use this rather than `python -m http.server`: routes are real paths now, so a
deep link like `/programs` needs the SPA fallback this server provides, and it
sends `Cache-Control: no-store` so a plain refresh always shows your edits.

Opening `index.html` directly off disk no longer works — real paths need a
server. That is the trade-off for being indexable.

## Building

```bash
node tools/build.mjs            # -> dist/, 30 pages + 404
node tools/build-sitemap.mjs    # -> sitemap.xml
node tools/test.mjs             # needs jsdom
```

The build does three things worth knowing about:

1. **Prerenders every route.** The page functions are pure string builders, so
   the build imports the part of the script above `route()` and calls them
   directly — no headless browser needed.
2. **Extracts CSS and JS once.** Each page drops from ~115 KB to ~30 KB and the
   shared files are content-hashed, so they cache forever and are fetched once
   across the whole site.
3. **Generates the service worker** with those hashes baked in, so a new build
   automatically invalidates the old cache.

## How the site is wired

All content lives in arrays at the top of the `<script>`:

| Array | What it drives |
|---|---|
| `P` | the 8 individual programs |
| `O` | the 3 organisation programs |
| `AUD` | audience chips on the homepage |
| `faqs` | FAQ page **and** the `FAQPage` structured data |
| `quotes` | testimonials — sections hide themselves when it is empty |
| `clients` | the "Trusted by" wall — hidden while empty |

`route()` reads `location.pathname`, picks a page function, and sets the title,
description, canonical and Open Graph tags. Internal links are plain `<a href="/...">`;
a single click handler intercepts same-origin navigation and calls `route()`.
Old `#/path` links still work — they are rewritten to real paths on load.

`schemaJSON()` builds the JSON-LD from the same arrays the page renders from, so
structured data cannot drift from what visitors see. A `filled()` guard stops any
unfinished `[bracketed]` text reaching Google.

### Adding a testimonial

Append to `quotes`. Nothing else to touch:

```js
{ q: 'what the student said', name: 'Their name', role: 'Context, city' }
```

### Adding a client to "Trusted by"

Append to `clients`. The section appears automatically once it is non-empty.

## Deploying

Vercel, with `dist` as the output directory. `vercel.json` sets `cleanUrls`,
long immutable caching for hashed assets, must-revalidate for HTML, security
headers, and redirects for likely-mistyped URLs (`/courses`, `/book`, `/demo`…).

## Before you go live

Two values are still needed, and both come from your own Google account:

```bash
node tools/configure.mjs --show      # what is set right now
node tools/configure.mjs --ga G-XXXXXXXXXX --verify <search-console-token>
node tools/build.mjs                 # then redeploy
```

Until the analytics ID is set, no tracking script loads at all — which is why
the site currently needs no cookie banner.

See `LAUNCH.md` for the rest (Google Business Profile, refund terms).

## Fonts and icons

Both typefaces are variable fonts served from this domain — one file each
covers every weight the design uses, 123 KB for the pair. Nothing is requested
from Google, so a page load does not tell anyone else that someone visited.

Three characters the design needed — the two arrows and the rating star — are
absent from both fonts' latin subsets. They are drawn as inline SVG instead of
typed as text, which also means the star looks the same on every platform
rather than borrowing whatever glyph the device happens to have.

If you ever change a font file, rename it. They are cached for 30 days.

## Colour contrast

Every colour pair in use passes WCAG AA. The two tightest have little headroom,
so check them if you change the palette:

- `--acc-t` on `--ink` — 4.64:1
- `--lav` on `--ink2` — 4.99:1
