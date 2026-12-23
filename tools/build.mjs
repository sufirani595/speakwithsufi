#!/usr/bin/env node
/**
 * Prerenders every route to real static HTML in dist/.
 *
 *   node tools/build.mjs
 *
 * Why: the site is a single-page app. Google can run JavaScript, but a page
 * that arrives as finished HTML is indexed faster and more reliably, and it
 * paints immediately instead of after the script runs. So each route gets its
 * own file with its content, title, description, canonical and JSON-LD already
 * in it. The script still boots on top for client-side navigation.
 *
 * No dependencies: the page functions are pure string builders, so they are
 * evaluated directly with a tiny DOM stub rather than a headless browser.
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SITE = 'https://speakwithsufi.com';

const src = readFileSync(join(ROOT, 'index.html'), 'utf8');
const script = src.match(/<script>([\s\S]*)<\/script>\s*<\/body>/)[1];

// Everything above route() is pure data + page functions.
const pure = script.slice(0, script.indexOf('function route(){'));
const stub = {
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }),
  head: { appendChild() {} },
  addEventListener() {},
};
const api = new Function('document', 'location', 'window', 'history', 'matchMedia', `
${pure}
return {P,O,ALL,byS,titles,descs,schemaJSON,
        home,programs,program,pricing,about,results,faq,privacy,refunds,contact,orgs,orgProgram,notFound};
`)(stub, { pathname: '/', hash: '' }, { addEventListener() {} }, {}, () => ({ matches: false }));

const { P, O, byS, titles, descs, schemaJSON,
        home, programs, program, pricing, about, results, faq, privacy, refunds, contact, orgs, orgProgram } = api;

// ---- the route table -------------------------------------------------------
const pages = [
  ['/',               () => home(),        null],
  ['/programs',       () => programs(),    'programs'],
  ['/pricing',        () => pricing(),     'pricing'],
  ['/organisations',  () => orgs(),        'organisations'],
  ['/about',          () => about(),       'about'],
  ['/results',        () => results(),     'results'],
  ['/faq',            () => faq(),         'faq'],
  ['/refunds',        () => refunds(),     'refunds'],
  ['/privacy',        () => privacy(),     'privacy'],
  ['/contact',        () => contact(),     'contact'],
];
for (const p of P) pages.push([`/program/${p.s}`, () => program(p), 'program', p]);
for (const p of O) pages.push([`/program/${p.s}`, () => orgProgram(p), 'program', p]);
for (const p of P) pages.push([`/contact/${p.s}`, () => contact(p.s), 'contact', p]);
for (const p of O) pages.push([`/contact/${p.s}`, () => orgs(p.s), 'organisations', p]);

const ld = schemaJSON();

// CSS and JS are extracted once and shared by every page, so each HTML file is
// small and the browser caches the heavy parts across navigations. The source
// index.html stays a single file; only the build output is split.
const cssRaw = src.match(/<style>([\s\S]*?)<\/style>/)[1];
const hash = t => createHash('sha256').update(t).digest('hex').slice(0, 10);
const cssName = `assets/site.${hash(cssRaw)}.css`;
const jsName  = `assets/site.${hash(script)}.js`;

function render(path, html, key, prog) {
  const title = 'SpeakWithSufi — ' + (prog ? prog.n : (titles[key || ''] || titles['']));
  const desc = prog ? prog.short : (descs[key || ''] || descs['']);
  // /contact/<slug> only preselects a dropdown: canonicalise it to the real
  // page so the 11 variants do not compete as duplicate content.
  let self = path === '/' ? '/' : path;
  if (key === 'contact' && prog) self = '/contact';
  if (key === 'organisations' && prog) self = '/organisations';
  const canonical = SITE + self;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  let out = src;
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  out = out.replace(/(<meta name="description" content=")[^"]*(">)/, `$1${esc(desc)}$2`);
  out = out.replace(/(<link rel="canonical" href=")[^"]*(">)/, `$1${canonical}$2`);
  out = out.replace(/(<meta property="og:url" content=")[^"]*(">)/, `$1${canonical}$2`);
  out = out.replace(/(<meta property="og:title" content=")[^"]*(">)/, `$1${esc(title)}$2`);
  out = out.replace(/(<meta property="og:description" content=")[^"]*(">)/, `$1${esc(desc)}$2`);
  out = out.replace(/(<meta name="twitter:title" content=")[^"]*(">)/, `$1${esc(title)}$2`);
  out = out.replace(/(<meta name="twitter:description" content=")[^"]*(">)/, `$1${esc(desc)}$2`);
  out = out.replace('</head>', `<script type="application/ld+json">${ld}</script>\n</head>`);
  out = out.replace('<main id="app" tabindex="-1"></main>', `<main id="app" tabindex="-1">${html}</main>`);
  out = out.replace(/<style>[\s\S]*?<\/style>/, `<link rel="stylesheet" href="/${cssName}">`);
  out = out.replace(/<script>[\s\S]*<\/script>(\s*<\/body>)/, `<script src="/${jsName}" defer></script>$1`);
  return out;
}

// ---- write -----------------------------------------------------------------
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

let n = 0;
const seen = new Set();
for (const [path, fn, key, prog] of pages) {
  if (seen.has(path)) continue;
  seen.add(path);
  const dir = path === '/' ? DIST : join(DIST, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), render(path, fn(), key, prog));
  n++;
}

// 404 page (Vercel serves dist/404.html for unmatched paths)
writeFileSync(join(DIST, '404.html'),
  render('/404', api.notFound(), null, null).replace(
    /(<meta name="robots" content=")[^"]*(">)/, '$1noindex,follow$2'));

for (const f of ['assets', 'robots.txt', 'sitemap.xml', 'site.webmanifest']) {
  const from = join(ROOT, f);
  if (existsSync(from)) cpSync(from, join(DIST, f), { recursive: true });
}
// the untouched source logo is a design asset, not something the site serves
rmSync(join(DIST, 'assets/img/logo-original.png'), { force: true });

writeFileSync(join(DIST, cssName), cssRaw);
writeFileSync(join(DIST, jsName), script);

// Service worker: the hashed filenames are baked in, so a new build gets a new
// cache version and the old one is dropped automatically.
const shellFiles = [
  '/', '/' + cssName, '/' + jsName,
  '/assets/fonts/inter-latin.woff2', '/assets/fonts/bricolage-latin.woff2',
  '/assets/img/logo-light.png', '/assets/img/sufi.jpg',
];
const sw = readFileSync(join(ROOT, 'tools/sw-template.js'), 'utf8')
  .replace('__VERSION__', hash(cssRaw + script).slice(0, 8))
  .replace('__SHELL__', 'shell-' + hash(cssRaw + script).slice(0, 8))
  .replace('__PRECACHE__', JSON.stringify(shellFiles));
writeFileSync(join(DIST, 'sw.js'), sw);

const kb = f => (readFileSync(join(DIST, f)).length / 1024).toFixed(1);
console.log(`prerendered ${n} pages + 404 into dist/`);
console.log(`  ${cssName}  ${kb(cssName)} KB`);
console.log(`  ${jsName}  ${kb(jsName)} KB`);
console.log(`  index.html  ${kb('index.html')} KB`);
