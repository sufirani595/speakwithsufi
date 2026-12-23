#!/usr/bin/env node
/**
 * Regenerates sitemap.xml from the program data inside index.html,
 * so the sitemap can never drift from the site.
 *
 *   node tools/build-sitemap.mjs            # path mode (default)
 *   node tools/build-sitemap.mjs --hash     # hash mode (see caveat below)
 *
 * CAVEAT: search engines discard the #fragment of a URL. While the site uses
 * hash routing (#/programs), every page collapses to one indexable URL and a
 * sitemap of hash URLs is ignored. Hash mode therefore emits only "/" — it is
 * honest, not broken. Switch the router to real paths to use path mode.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://speakwithsufi.com';
const hashMode = process.argv.includes('--hash');

const src = readFileSync(join(root, 'index.html'), 'utf8');
const js = src.match(/<script>([\s\S]*?)<\/script>/)[1];
const data = js.slice(0, js.indexOf('const orgCard'));
const { P, O } = new Function(data + '; return {P,O};')();

const today = new Date().toISOString().slice(0, 10);
const pages = [
  ['/', '1.0', 'weekly'],
  ['/programs', '0.9', 'monthly'],
  ['/pricing', '0.9', 'monthly'],
  ['/organisations', '0.8', 'monthly'],
  ['/about', '0.7', 'monthly'],
  ['/results', '0.7', 'monthly'],
  ['/contact', '0.8', 'monthly'],
  ['/faq', '0.6', 'monthly'],
  ['/refunds', '0.4', 'yearly'],
  ['/privacy', '0.3', 'yearly'],
  ...P.map(p => [`/program/${p.s}`, '0.8', 'monthly']),
  ...O.map(p => [`/program/${p.s}`, '0.7', 'monthly']),
];

const list = hashMode ? [['/', '1.0', 'weekly']] : pages;
const note = hashMode
  ? `\n<!-- Hash routing is in use: search engines strip #fragments, so only the\n     root URL is indexable. Re-run in path mode after switching to real paths. -->`
  : '';

const body = list.map(([loc, pri, freq]) => `  <url>
    <loc>${SITE}${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${pri}</priority>
  </url>`).join('\n');

writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>${note}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`);

console.log(`sitemap.xml: ${list.length} URL${list.length > 1 ? 's' : ''} (${hashMode ? 'hash' : 'path'} mode)`);
