#!/usr/bin/env node
/**
 * Puts your Google Analytics ID and Search Console token into index.html,
 * so you never have to find the right line by hand.
 *
 *   node tools/configure.mjs --ga G-XXXXXXXXXX
 *   node tools/configure.mjs --verify aBc123...
 *   node tools/configure.mjs --ga G-XXXXXXXXXX --verify aBc123...
 *   node tools/configure.mjs --show          (just report what is set)
 *
 * Run `node tools/build.mjs` afterwards, then redeploy.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'index.html');
let src = readFileSync(FILE, 'utf8');

const arg = n => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] : null; };
const GA_RE = /const GA_ID = '([^']*)';/;
const V_RE = /<meta name="google-site-verification" content="([^"]*)">/;

const show = () => {
  const ga = src.match(GA_RE)?.[1];
  const v = src.match(V_RE)?.[1];
  console.log(`  Analytics ID        ${ga ? ga : '(not set — no tracking script loads)'}`);
  console.log(`  Search Console tag  ${v ? v.slice(0, 12) + '…' : '(not set)'}`);
};

if (process.argv.includes('--show') || process.argv.length < 3) {
  console.log('Current configuration:'); show();
  if (process.argv.length < 3) console.log('\nTo set:  node tools/configure.mjs --ga G-XXXXXXXXXX --verify <token>');
  process.exit(0);
}

let changed = 0;
const ga = arg('ga');
if (ga) {
  if (!/^G-[A-Z0-9]{6,}$/i.test(ga)) {
    console.error(`!! "${ga}" is not a Measurement ID. It starts with G- and comes from`);
    console.error('   Google Analytics > Admin > Data streams > your web stream.');
    console.error('   (A number like 123456789 is the Property ID, which is a different thing.)');
    process.exit(1);
  }
  if (!GA_RE.test(src)) { console.error('!! could not find GA_ID in index.html'); process.exit(1); }
  src = src.replace(GA_RE, `const GA_ID = '${ga.toUpperCase()}';`); changed++;
}

const v = arg('verify');
if (v) {
  const token = v.replace(/^.*content=["']?/, '').replace(/["'].*$/, '').trim();
  if (!/^[A-Za-z0-9_-]{20,}$/.test(token)) {
    console.error(`!! "${token}" does not look like a verification token.`);
    console.error('   In Search Console choose the "HTML tag" method and paste either the');
    console.error('   whole <meta> tag or just the content="..." value.');
    process.exit(1);
  }
  if (!V_RE.test(src)) { console.error('!! could not find the verification meta tag'); process.exit(1); }
  src = src.replace(V_RE, `<meta name="google-site-verification" content="${token}">`); changed++;
}

if (!changed) { console.log('Nothing to change.'); process.exit(0); }
writeFileSync(FILE, src);
console.log(`Updated index.html.`); show();
console.log('\nNext:  node tools/build.mjs   then redeploy.');
