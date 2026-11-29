// Rendered-page checks against PROMPT.md, in headless Chromium.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openPage } from './cdp.mjs';

async function withPage(opts, fn) {
  const page = await openPage(opts);
  try { return await fn(page); } finally { await page.close(); }
}

test('heading levels never skip going down', () => withPage({}, async (p) => {
  const levels = await p.eval(`[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => +h.tagName[1])`);
  assert.equal(levels[0], 1);
  for (let i = 1; i < levels.length; i++) assert.ok(levels[i] <= levels[i - 1] + 1, `h${levels[i - 1]} → h${levels[i]}`);
}));

test('role tabs follow the WAI-ARIA keyboard pattern', () => withPage({}, async (p) => {
  const state = () => p.eval(`(() => {
    const tabs = [...document.querySelectorAll('[role=tab]')];
    return {
      listHidden: document.querySelector('[role=tablist]').hidden,
      selected: tabs.filter(t => t.getAttribute('aria-selected') === 'true').map(t => t.textContent),
      zeroIndex: tabs.filter(t => t.tabIndex === 0).map(t => t.textContent),
      focused: document.activeElement.textContent,
      shown: [...document.querySelectorAll('[role=tabpanel]')].filter(x => !x.hidden).map(x => x.id),
    };
  })()`);
  let s = await state();
  assert.equal(s.listHidden, false);
  assert.deepEqual(s.selected, ['Technician']);
  assert.deepEqual(s.shown, ['panel-tech']);
  await p.eval(`document.getElementById('tab-tech').focus()`);
  const expectAfter = async (key, name, panel) => {
    await p.key(key);
    s = await state();
    assert.deepEqual(s.selected, [name], key);
    assert.deepEqual(s.zeroIndex, [name], key);
    assert.equal(s.focused, name, key);
    assert.deepEqual(s.shown, [panel], key);
  };
  await expectAfter('ArrowRight', 'Supervisor', 'panel-sup');
  await expectAfter('End', 'QA & safety', 'panel-qa');
  await expectAfter('ArrowRight', 'Technician', 'panel-tech');
  await expectAfter('ArrowLeft', 'QA & safety', 'panel-qa');
  await expectAfter('Home', 'Technician', 'panel-tech');
}));

test('without JavaScript all four role panels show and the tab row is hidden', () => withPage({ js: false }, async (p) => {
  const r = await p.eval(`({
    list: getComputedStyle(document.querySelector('[role=tablist]')).display,
    panels: [...document.querySelectorAll('[role=tabpanel]')].filter(x => getComputedStyle(x).display !== 'none').length,
  })`);
  assert.equal(r.list, 'none');
  assert.equal(r.panels, 4);
}));

for (const width of [320, 375, 600, 900, 1280, 1600]) {
  test(`no horizontal scroll at ${width}px`, () => withPage({ width }, async (p) => {
    const r = await p.eval(`({ sw: document.documentElement.scrollWidth, iw: innerWidth })`);
    assert.ok(r.sw <= r.iw, `scrollWidth ${r.sw} > ${r.iw}`);
  }));
}

test('reduced motion: no ticket animation, compare bars still fill', () => withPage({ reducedMotion: true }, async (p) => {
  const anims = await p.eval(`document.querySelector('.ticket').getAnimations({ subtree: true }).length`);
  assert.equal(anims, 0);
  await p.eval(`document.getElementById('compare').scrollIntoView(); new Promise(r => setTimeout(r, 400))`);
  const ratio = await p.eval(`(() => { const b = document.querySelector('.way--new .bar'); return b.firstElementChild.getBoundingClientRect().width / b.getBoundingClientRect().width; })()`);
  assert.ok(Math.abs(ratio - 0.4) < 0.02, `ratio ${ratio}`);
}));

test('visible focus ring: 3px stamp outline, 3px offset', () => withPage({}, async (p) => {
  await p.key('Tab'); // skip link
  await p.key('Tab'); // brand
  const r = await p.eval(`(() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor]; })()`);
  assert.deepEqual(r, ['solid', '3px', '3px', 'rgb(31, 78, 140)']);
}));

test('keyboard focus never lands inside the hero ticket', () => withPage({}, async (p) => {
  for (let i = 0; i < 12; i++) {
    await p.key('Tab');
    const inTicket = await p.eval(`!!document.activeElement.closest('.ticket')`);
    assert.equal(inTicket, false, `tab ${i + 1}`);
  }
}));

const typeAt = (p, sel) => p.eval(`(() => { const s = getComputedStyle(document.querySelector(${JSON.stringify(sel)})); return { size: parseFloat(s.fontSize), lh: s.lineHeight, weight: s.fontWeight, family: s.fontFamily }; })()`);

for (const [width, h1, h2] of [[1600, 84, 60], [320, 48, 40]]) {
  test(`type scale at ${width}px: h1 ${h1}px, band and contact h2 ${h2}px`, () => withPage({ width }, async (p) => {
    assert.equal((await typeAt(p, 'h1')).size, h1);
    const band = await typeAt(p, '.band h2');
    assert.deepEqual([band.size, band.lh, band.weight], [h2, `${h2}px`, '600']);
    const contact = await typeAt(p, '#contact h2');
    assert.deepEqual([contact.size, contact.lh, contact.weight], [h2, `${h2}px`, '700']);
  }));
}

test('every h3 is Barlow 600 at 20–24px', () => withPage({}, async (p) => {
  const h3s = await p.eval(`[...document.querySelectorAll('h3')].map(h => { const s = getComputedStyle(h); return { t: h.textContent, size: parseFloat(s.fontSize), weight: s.fontWeight, family: s.fontFamily }; })`);
  for (const h of h3s) {
    assert.ok(h.size >= 20 && h.size <= 24, `${h.t}: ${h.size}px`);
    assert.equal(h.weight, '600', h.t);
    assert.match(h.family, /^"?Barlow"?,/, h.t);
  }
}));

for (const [width, pad] of [[320, '20px'], [599, '20px'], [600, '32px'], [700, '32px'], [1280, '32px']]) {
  test(`side gutter is ${pad} at ${width}px`, () => withPage({ width }, async (p) => {
    assert.equal(await p.eval(`getComputedStyle(document.querySelector('.wrap')).paddingLeft`), pad);
  }));
}

test('touch targets are at least 44px tall on a phone', () => withPage({ width: 375 }, async (p) => {
  const small = await p.eval(`[...document.querySelectorAll('a, button')]
    .filter(el => !el.classList.contains('skip') && !el.closest('[aria-hidden="true"]') && el.getClientRects().length)
    .map(el => ({ t: el.textContent.trim().slice(0, 30), h: el.getBoundingClientRect().height }))
    .filter(x => x.h < 44)`);
  assert.deepEqual(small, []);
}));
