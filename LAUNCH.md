# Pre-launch checklist — answers needed

Every `[placeholder]` in `index.html`, plus the launch decisions, in the order
they block going live. 48 questions in 10 groups.

**Legend** — 🔴 blocker (site looks unfinished or untrustworthy without it)
· 🟡 important (can launch, fix within a week) · ⚪ nice to have

---

## Status as of 23 December 2026

Groups 1–8 are **done** — every placeholder is filled with real content, and
`node tools/test.mjs` guards against any creeping back in.

Also done since: real paths so all 31 pages can be indexed, prerendered static
HTML, extracted and cached CSS/JS, a service worker, app icons, the social
share card, and the privacy policy.

**What is actually left:**

| | What | Who can do it |
|---|---|---|
| 🔴 | Google Analytics Measurement ID | you — `node tools/configure.mjs --ga G-…` |
| 🔴 | Search Console verification token | you — `node tools/configure.mjs --verify …` |
| 🔴 | Google Business Profile | you — needs phone/postcard verification |
| 🟡 | Confirm the refund terms I drafted | see /refunds — four numbers to approve |
| 🟡 | Check the email address is right | LinkedIn shows a different one |
| ⚪ | Business registration / GST | only if you invoice companies |

Everything below is the original checklist, kept for reference.

---

## 1. Proof numbers 🔴

These appear in **four** places (homepage hero, the orange strip, About,
Results), so a wrong guess is visible site-wide.

| # | Question | Where |
|---|---|---|
| 1 | How many students have you trained, in total? | hero, strip, About, Results |
| 2 | How many students have cracked interviews after your coaching? | hero, About, Results |
| 3 | Average rating — what number, and **from which platform** (Google, Instagram, internal feedback)? | hero, Results |
| 4 | How many years have you been coaching? | About |
| 5 | Instagram follower count | About |

> ⚠️ **If you don't have real figures, say so and I'll remove these blocks
> rather than publish invented ones.** Inflated claims are an ASCI compliance
> risk the moment you run paid ads in India, and a single screenshot of a
> wrong number costs more trust than an empty space ever would.

## 2. Pricing 🔴

| # | Question |
|---|---|
| 6 | Do you want prices **shown publicly at all**, or replaced with "Fees on request"? |
| 7 | 1-on-1 price per month (₹) |
| 8 | Group batch price per month (₹) |
| 9 | Next batch start date |
| 10 | Batch size — how many learners per batch? |
| 11 | Mock interviews included per month, in a batch (1-on-1 says "unlimited") |
| 12 | Any joining fee, materials fee, or discount for paying upfront? |

## 3. Program durations 🔴

One per program page. Each currently reads `[X] weeks`.

| # | Program | Unit |
|---|---|---|
| 13 | Spoken English | weeks |
| 14 | Interview Mastery | weeks |
| 15 | Public Speaking | weeks |
| 16 | Fearless Confidence | weeks |
| 17 | Personality & Soft Skills | weeks |
| 18 | Kids & Teens English | **months** |
| 19 | IELTS & Study-Abroad Speaking | weeks |
| 20 | Pronunciation & Accent | weeks |
| 21 | IELTS — what target band do you promise? (`Target band: [X]+`) |  |
| 22 | Kids & Teens — confirm the age range (currently 8–17) |  |

## 4. Organisation formats 🟡

| # | Question |
|---|---|
| 23 | Corporate: half-day/1-day workshop — how many hours? |
| 24 | Corporate: multi-week program — how many weeks? |
| 25 | Campus: guest session hours · bootcamp days · semester weeks |
| 26 | Train-the-trainer: workshop hours · certification weeks |
| 27 | Do you offer **on-site** training, or online only? |
| 28 | Train-the-trainer: do trainees get a certificate? |

## 5. Schedule & policies 🔴

| # | Question |
|---|---|
| 29 | Which app — Zoom, Google Meet, or something else? |
| 30 | Class hours — which days, which times? (currently "Mon–Sat, 7 AM – 10 PM") |
| 31 | Do you teach students in other time zones? Which hours? |
| 32 | Do students get a certificate on completion? |
| 33 | Missed-class policy — make-up class, recording, or neither? |
| 34 | How fast do you reply on WhatsApp? (sets the expectation on the contact page) |
| 35 | Proposal turnaround for organisations (currently "2 working days") |

## 6. About Sufi 🔴

The About page is three empty paragraphs right now — it is the second most
visited page on a coaching site and currently says nothing.

| # | Question |
|---|---|
| 36 | Your story: where you're from, how you learnt English, the moment you decided to teach, your first student |
| 37 | What makes your teaching different, in your own words |
| 38 | Qualification / degree + institution + year |
| 39 | Certification + issuing body |
| 40 | Previous experience / role + organisation + years |

## 7. Social proof 🔴

| # | Question |
|---|---|
| 41 | 6 testimonials — name, role/city, and what changed after classes |
| 42 | Do you have **written permission** to use each student's name and story? |
| 43 | Company logos ("where our students work") — do you have permission to display them? |
| 44 | Client logos ("trusted by") — same question |

> ⚠️ Using a company's logo to imply endorsement without permission is a
> trademark problem. Safer alternative: "Our students work at companies
> including…" as plain text. Say the word and I'll switch it.

## 8. Images 🟡

| # | Needed | Size |
|---|---|---|
| 45 | Portrait of Sufi (homepage) | square, 1:1 |
| 46 | Photo of Sufi teaching (About) | 4:5 portrait |
| 47 | 4 Instagram reels to embed (Results) — or drop the section | 9:16 |
| 48 | App icons + social card JPG — I have the design, needs export | see README |

## 9. Technical / launch 🔴

| # | Question |
|---|---|
| 49 | Is **speakwithsufi.com** registered, and do you control the DNS? |
| 50 | Where will it be hosted? (Netlify / Cloudflare Pages / Hostinger / other) |
| 51 | Does **hello@speakwithsufi.com** actually exist and get read? |
| 52 | Confirm the WhatsApp number: **+91 76677 35034** |
| 53 | Do you want analytics? (Google Analytics / Plausible / none) |
| 54 | Set up Google Search Console + Google Business Profile? |
| 55 | Convert hash routing to real paths before launch? (see README — without it only the homepage can rank) |

## 10. Legal ⚪ but needed before ads

| # | Question |
|---|---|
| 56 | Privacy policy — required by Google/Meta before you can run ads |
| 57 | Refund / cancellation policy |
| 58 | Business registration name + GST status, if fees are collected formally |

---

## What I can do without any answers

- Export the social card and app icons from the SVG I made
- Convert the router to real paths + add host redirect rules
- Replace the logo walls with permission-safe text
- Remove the stat blocks if the numbers aren't real yet
