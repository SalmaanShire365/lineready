// Checks the static export (out/) against PROMPT.md's Rules, in headless Chromium.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { openPage } from './cdp.mjs';
import { serve } from './serve.mjs';

let server;
before(async () => { server = await serve(fileURLToPath(new URL('../out', import.meta.url))); });
after(() => server.close());

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Wait until client code has started (Motion adds .motion, or 1s passes under reduced motion).
const settle = (p) => p.eval(`new Promise(r => { const t0 = performance.now(); (function w() {
  if (document.documentElement.classList.contains('motion') || performance.now() - t0 > 1000) r(); else setTimeout(w, 20); })(); })`);

export async function withPage(opts, fn) {
  const { hash = '', ...rest } = opts;
  const page = await openPage({ url: server.url + hash, ...rest });
  try { return await fn(page); } finally { await page.close(); }
}

test('one h1', () => withPage({}, async (p) => {
  assert.equal(await p.eval(`document.querySelectorAll('h1').length`), 1);
}));

test('heading levels never skip going down', () => withPage({}, async (p) => {
  const levels = await p.eval(`[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => +h.tagName[1])`);
  assert.equal(levels[0], 1);
  for (let i = 1; i < levels.length; i++) assert.ok(levels[i] <= levels[i - 1] + 1, `h${levels[i - 1]} → h${levels[i]}`);
}));

test('no prices, statistics or testimonials in copy', () => withPage({}, async (p) => {
  const text = await p.eval(`document.body.innerText`);
  assert.doesNotMatch(text, /\$\s?\d|\bper (month|year)\b|\d+\s?%|testimonial/i);
}));

test('samples are labelled', () => withPage({}, async (p) => {
  const text = await p.eval(`document.body.innerText`);
  assert.ok(text.includes('Machines, manual text and work orders shown on this page are samples.'));
  assert.match(text, /illustrative/i);
}));

for (const width of [320, 375, 520, 900, 1280, 1600]) {
  test(`no horizontal scroll at ${width}px`, () => withPage({ width }, async (p) => {
    await sleep(300);
    const r = await p.eval(`({
      sw: document.documentElement.scrollWidth, iw: innerWidth,
      over: [...document.querySelectorAll('body *')]
        .filter(el => !el.closest('[aria-label="Sample requests"]') && el.getClientRects().length && el.getBoundingClientRect().right > innerWidth + 1)
        .map(el => el.tagName + ': ' + el.textContent.trim().slice(0, 40)),
    })`);
    assert.ok(r.sw <= r.iw, `scrollWidth ${r.sw} > ${r.iw}`);
    assert.deepEqual(r.over, []);
  }));
}

test('content visible without JS', () => withPage({ js: false }, async (p) => {
  const r = await p.eval(`({
    motion: document.documentElement.classList.contains('motion'),
    hidden: [...document.querySelectorAll('[data-rise]')].filter(el => getComputedStyle(el).opacity !== '1').length,
    firstPanel: (() => { const el = document.getElementById('panel-tech'); return !!el && getComputedStyle(el).display !== 'none'; })(),
  })`);
  assert.deepEqual(r, { motion: false, hidden: 0, firstPanel: true });
}));

test('reduced motion turns motion off', () => withPage({ reducedMotion: true }, async (p) => {
  await sleep(300);
  const r = await p.eval(`(() => {
    const sign = [...document.querySelectorAll('#top p')].find(x => x.textContent === 'Approved after opening 2 sources');
    return {
      motion: document.documentElement.classList.contains('motion'),
      lenis: document.documentElement.classList.contains('lenis'),
      marquee: getComputedStyle(document.querySelector('[aria-label="Sample requests"] ul')).animationName,
      signOpacity: sign ? getComputedStyle(sign.closest('div').parentElement).opacity : 'missing',
    };
  })()`);
  assert.deepEqual(r, { motion: false, lenis: false, marquee: 'none', signOpacity: '1' });
}));

test('role tabs follow the WAI-ARIA keyboard pattern', () => withPage({}, async (p) => {
  const state = () => p.eval(`(() => {
    const tabs = [...document.querySelectorAll('[aria-label="Roles"] [role=tab]')];
    return {
      selected: tabs.filter(t => t.getAttribute('aria-selected') === 'true').map(t => t.firstChild.textContent),
      zero: tabs.filter(t => t.tabIndex === 0).map(t => t.firstChild.textContent),
      focused: document.activeElement.firstChild?.textContent,
    };
  })()`);
  await p.eval(`document.getElementById('tab-tech').focus()`);
  for (const [key, name] of [['ArrowRight', 'Supervisor'], ['End', 'QA & safety'], ['ArrowRight', 'Technician'], ['ArrowLeft', 'QA & safety'], ['Home', 'Technician']]) {
    await p.key(key);
    await sleep(50);
    const s = await state();
    assert.deepEqual(s, { selected: [name], zero: [name], focused: name }, key);
  }
}));

test('role tabs control panels that exist', () => withPage({}, async (p) => {
  const r = await p.eval(`[...document.querySelectorAll('[role=tablist]')].map(list => ({
    list: list.getAttribute('aria-label'),
    missing: [...list.querySelectorAll('[role=tab]')].map(t => t.getAttribute('aria-controls')).filter(id => document.getElementById(id || '')?.getAttribute('role') !== 'tabpanel'),
    visible: [...list.querySelectorAll('[role=tab]')].map(t => document.getElementById(t.getAttribute('aria-controls') || '')).filter(el => el && el.getClientRects().length > 0).length,
  }))`);
  for (const l of r) {
    assert.deepEqual(l.missing, [], l.list);
    assert.equal(l.visible, 1, l.list);
  }
}));

for (const width of [375, 1280]) {
  test(`touch targets are at least 44px at ${width}px`, () => withPage({ width }, async (p) => {
    await sleep(300);
    const small = await p.eval(`[...document.querySelectorAll('a, button, select, input')]
      .filter(el => !el.classList.contains('skip') && !el.closest('[aria-hidden="true"]') && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
      .map(el => ({ t: (el.textContent || el.name).trim().slice(0, 30), h: Math.round(el.getBoundingClientRect().height * 10) / 10 }))
      .filter(x => x.h < 44)`);
    assert.deepEqual(small, []);
  }));
}

test('walkthrough form shows a status after submit', () => withPage({}, async (p) => {
  await p.eval(`(() => {
    const input = document.getElementById('join-email');
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(input, 'a@b.co');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.form.requestSubmit();
  })()`);
  await sleep(200);
  assert.equal(await p.eval(`document.querySelector('#contact [role=status]').textContent`), 'Your email app should open with a message ready to send.');
}));

test('visible focus ring', () => withPage({}, async (p) => {
  await p.key('Tab');
  await p.key('Tab');
  const r = await p.eval(`(() => { const s = getComputedStyle(document.activeElement); return { tag: document.activeElement.tagName, style: s.outlineStyle, width: s.outlineWidth }; })()`);
  assert.equal(r.tag, 'A');
  assert.notEqual(r.style, 'none');
  assert.notEqual(r.width, '0px');
}));

test('problem toggle follows the tabs keyboard pattern', () => withPage({}, async (p) => {
  const state = () => p.eval(`(() => {
    const tabs = [...document.querySelectorAll('[aria-label="Where to look"] [role=tab]')];
    const sel = tabs.find(t => t.getAttribute('aria-selected') === 'true');
    const panel = sel && document.getElementById(sel.getAttribute('aria-controls') || '');
    return {
      selected: sel?.textContent, focused: document.activeElement.textContent,
      zero: tabs.filter(t => t.tabIndex === 0).map(t => t.textContent),
      panelText: panel ? panel.textContent : null,
    };
  })()`);
  await p.eval(`[...document.querySelectorAll('[aria-label="Where to look"] [role=tab]')][0].focus()`);
  await p.key('ArrowRight');
  await sleep(50);
  let s = await state();
  assert.equal(s.selected, 'Past work orders');
  assert.equal(s.focused, 'Past work orders');
  assert.deepEqual(s.zero, ['Past work orders']);
  assert.ok(s.panelText?.includes('WO-26-0056  Star wheel replaced'), 'panel shows past work orders');
  await p.key('ArrowLeft');
  await sleep(50);
  s = await state();
  assert.equal(s.selected, 'Shared drive');
  assert.equal(s.focused, 'Shared drive');
  assert.ok(s.panelText?.includes('Capper_manual_FINAL_v2.pdf'));
}));

for (const width of [375, 1280]) {
  test(`compact nav "Book" pill is at least 44px at ${width}px`, () => withPage({ width }, async (p) => {
    await settle(p);
    await p.eval(`document.getElementById('roles').scrollIntoView(); new Promise(r => setTimeout(r, 600))`);
    const h = await p.eval(`document.querySelector('nav[aria-label="Main"] a[href="#contact"]').getBoundingClientRect().height`);
    assert.ok(h >= 44, `height ${h}`);
  }));
}

for (const width of [375, 1280]) {
  test(`a link to #contact lands on the walkthrough section at ${width}px`, () => withPage({ width, hash: '#contact' }, async (p) => {
    await sleep(1500);
    const top = await p.eval(`Math.round(document.getElementById('contact').getBoundingClientRect().top)`);
    assert.ok(top >= 0 && top <= 150, `#contact top is ${top}px from the viewport top`);
  }));
}

for (const [width, label] of [[375, 'Book'], [1280, 'Book a walkthrough']]) {
  test(`nav CTA reads "${label}" at ${width}px`, () => withPage({ width }, async (p) => {
    const text = await p.eval(`document.querySelector('header > a[href="#contact"]').innerText.trim()`);
    assert.equal(text, label);
  }));
}

test('compact nav keeps focus off hidden controls', () => withPage({}, async (p) => {
  await settle(p);
  const islandBook = `document.querySelector('nav[aria-label="Main"] a[href="#contact"]')`;
  assert.equal(await p.eval(`${islandBook}.tabIndex`), -1);
  await p.eval(`document.getElementById('roles').scrollIntoView(); new Promise(r => setTimeout(r, 600))`);
  const r = await p.eval(`({
    book: ${islandBook}.tabIndex,
    pills: [...document.querySelectorAll('nav[aria-label="Main"] a:not([href="#contact"])')].map(a => getComputedStyle(a).visibility),
  })`);
  assert.equal(r.book, 0);
  assert.ok(r.pills.length === 5 && r.pills.every((v) => v === 'hidden'), JSON.stringify(r.pills));
}));

for (const hash of ['#%', '#50%off']) {
  test(`a malformed link fragment (${hash}) does not break the page`, () => withPage({ hash }, async (p) => {
    await settle(p);
    await sleep(300);
    assert.equal(await p.eval(`!!document.getElementById('main') && !!document.querySelector('h1')`), true);
  }));
}

test('compact nav hides the right CTA from keyboard focus', () => withPage({}, async (p) => {
  await settle(p);
  await p.eval(`document.getElementById('roles').scrollIntoView(); new Promise(r => setTimeout(r, 600))`);
  const vis = await p.eval(`getComputedStyle(document.querySelector('header > a[href="#contact"]')).visibility`);
  assert.equal(vis, 'hidden');
}));

for (const width of [320, 375]) {
  test(`hero tablet shows the signed bar inside its screen at ${width}px`, () => withPage({ width, reducedMotion: true }, async (p) => {
    await sleep(300);
    const r = await p.eval(`(() => {
      const signed = [...document.querySelectorAll('#top p')].find(x => x.textContent === 'Approved after opening 2 sources');
      const bar = signed.closest('div').parentElement;
      const screen = bar.parentElement;
      return { bar: Math.round(bar.getBoundingClientRect().bottom), screen: Math.round(screen.getBoundingClientRect().bottom) };
    })()`);
    assert.ok(r.bar <= r.screen, `signed bar bottom ${r.bar} > screen bottom ${r.screen}`);
  }));
}
