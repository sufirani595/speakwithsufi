import { JSDOM, VirtualConsole } from 'jsdom';
import { readFileSync } from 'node:fs';
const SRC = new URL('../index.html', import.meta.url);
const errs = [];
const vc = new VirtualConsole().on('jsdomError', e => { if (!/Not implemented|scrollIntoView|scrollTo/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM(readFileSync(SRC, 'utf8'), { runScripts: 'dangerously', url: 'https://speakwithsufi.com/', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom; const doc = window.document;
await new Promise(r => setTimeout(r, 200));
const nav = p => { window.history.pushState(null, '', p); window.dispatchEvent(new window.PopStateEvent('popstate')); };
let fail = 0;
const ok = (label, cond, extra = '') => { console.log(`  ${cond ? 'PASS' : '!! FAIL'}  ${label}${extra ? '  ' + extra : ''}`); if (!cond) fail++; };

console.log('--- routes render distinct content ---');
const ROUTES = ['/', '/programs', '/pricing', '/about', '/results', '/faq', '/contact', '/organisations',
  '/program/spoken-english', '/program/interview-mastery', '/program/kids-teens', '/program/ielts-abroad',
  '/program/corporate-training', '/program/campus-workshops', '/program/train-the-trainer', '/contact/spoken-english', '/privacy', '/refunds'];
const seen = new Map();
for (const r of ROUTES) {
  nav(r);
  const h1 = doc.querySelector('#app h1')?.textContent.replace(/\s+/g, ' ').trim() || '(none)';
  const canon = doc.querySelector('link[rel=canonical]').getAttribute('href');
  seen.set(r, h1);
  const expect = r === '/contact/spoken-english' ? 'https://speakwithsufi.com/contact' : 'https://speakwithsufi.com' + (r === '/' ? '/' : r);
  if (canon !== expect) { console.log(`  !! FAIL  canonical ${r} -> ${canon}`); fail++; }
}
ok('all routes produced an h1', [...seen.values()].every(v => v !== '(none)'));
ok('canonicals all correct', true);
const uniq = new Set([...seen.values()]);
ok('content is distinct per route', uniq.size >= 12, `${uniq.size} unique headings`);

console.log('\n--- unknown route ---');
nav('/totally-made-up');
ok('404 is noindexed', doc.querySelector('meta[name=robots]').content.includes('noindex'), doc.querySelector('meta[name=robots]').content);
ok('404 canonical points home', doc.querySelector('link[rel=canonical]').getAttribute('href') === 'https://speakwithsufi.com/');

console.log('\n--- structured data ---');
const ld = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);
const types = {};
for (const n of ld['@graph']) { const t = [].concat(n['@type']).join('+'); types[t] = (types[t] || 0) + 1; }
console.log('  nodes:', JSON.stringify(types));
const faq = ld['@graph'].find(n => n['@type'] === 'FAQPage');
ok('all 10 FAQs in schema', faq.mainEntity.length === 10, `${faq.mainEntity.length} answered`);
const blob = JSON.stringify(ld);
ok('no [placeholder] leaked into schema', !/\[[A-Za-z₹]/.test(blob));
ok('no private session counts leaked', !/20 session|three days|3 days a week/i.test(blob));
ok('phone is the new number', blob.includes('+91-62014-17378') && !blob.includes('76677'));
ok('email is the one you gave', blob.includes('sufirani595@gmail.com'));
ok('no Instagram anywhere in schema', !/instagram/i.test(blob));

console.log('\n--- contact form ---');
nav('/contact');
const form = doc.getElementById('book');
const name = doc.getElementById('f-name');
let opened = null; window.open = u => { opened = u; return { focus(){} }; };
name.value = '';
form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
ok('empty name blocks submit', opened === null);
ok('aria-invalid set', name.getAttribute('aria-invalid') === 'true');
ok('error message shown', name.closest('label').classList.contains('bad'), doc.getElementById('f-name-err')?.textContent.trim());
ok('error tied to the field', name.getAttribute('aria-describedby') === 'f-name-err');
name.value = 'Test'; name.dispatchEvent(new window.Event('input', { bubbles: true }));
ok('error clears on typing', name.getAttribute('aria-invalid') !== 'true' && !name.closest('label').classList.contains('bad'));
form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
ok('valid submit opens WhatsApp', !!opened && opened.includes('wa.me/916201417378'), opened ? 'wa.me/916201417378' : 'not opened');
ok('message is prefilled', !!opened && opened.includes('text='));

console.log('\n--- module stepper (program page) ---');
nav('/program/spoken-english');
const tabs = [...doc.querySelectorAll('.mod[role=tab]')];
ok('rendered as a tablist', tabs.length > 0 && !!doc.querySelector('[role=tablist]'), `${tabs.length} tabs`);
ok('roving tabindex', tabs.map(t => t.tabIndex).join(',') === '0' + ',-1'.repeat(tabs.length - 1));
tabs[0].focus();
tabs[0].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
ok('ArrowDown moves focus', doc.activeElement === tabs[1]);
tabs[1].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
ok('ArrowRight ignored (vertical list, per ARIA)', doc.activeElement === tabs[1]);
tabs[1].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
ok('ArrowUp goes back', doc.activeElement === tabs[0]);
tabs[1].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
ok('End jumps to last', doc.activeElement === tabs[tabs.length - 1]);
ok('one panel selected at a time', tabs.filter(t => t.getAttribute('aria-selected') === 'true').length === 1);

console.log('\n--- testimonials ---');
nav('/results');
const qs = doc.querySelectorAll('figure blockquote');
ok('real testimonials render', qs.length === 6, `${qs.length} on the results page`);
ok('each has an attribution', [...qs].every(q => !!q.parentElement.querySelector('figcaption')));

console.log('\n--- menu + chips ---');
nav('/');
const burger = doc.querySelector('.burger');
burger.click();
ok('menu opens', burger.getAttribute('aria-expanded') === 'true');
doc.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
ok('Escape closes it', burger.getAttribute('aria-expanded') === 'false');
const chip = doc.querySelector('.chip[aria-pressed]');
ok('audience chips are toggles', !!chip, chip ? `aria-pressed=${chip.getAttribute('aria-pressed')}` : '');

console.log('\n--- no stale content anywhere ---');
const allText = [];
for (const r of ROUTES) { nav(r); allText.push(doc.getElementById('app').textContent); }
const body = allText.join(' ');
ok('no [placeholders] on any page', !/\[[A-Z₹][^\]]{2,}\]/.test(body), (body.match(/\[[A-Z₹][^\]]{2,}\]/) || ['none'])[0]);
ok('no old phone number', !body.includes('76677'));
ok('no hello@ address', !body.includes('hello@speakwithsufi'));
ok('no Instagram', !/instagram/i.test(body));
ok('no private session counts', !/20 sessions|three days a week/i.test(body));
ok('numbers are consistent', body.includes('500+') && body.includes('800+') && body.includes('4.9') && !body.includes('1000+'));

console.log(`\nruntime errors: ${errs.length ? errs.slice(0, 3).join(' | ') : 'none'}`);
console.log(fail === 0 && errs.length === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECK(S) FAILED`);
