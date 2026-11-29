// Source-level checks against PROMPT.md. Node built-ins only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSite = (name) => readFileSync(root + name, 'utf8');
const html = readSite('index.html');
const css = readSite('styles.css');
const js = readSite('main.js');

const visibleText = html
  .replace(/<head>[\s\S]*?<\/head>/, '')
  .replace(/<script[\s\S]*?<\/script>/g, '')
  .replace(/<svg[\s\S]*?<\/svg>/g, '')
  .replace(/<[^>]+>/g, ' ');

test('document basics', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>LineReady — work orders from your own manuals<\/title>/);
  assert.match(html, /<meta name="theme-color" content="#1C2329">/);
  assert.match(html, /<meta name="description" content="[^"]+">/);
  assert.match(html, /<meta property="og:title" content="[^"]+">/);
  assert.match(html, /<meta property="og:description" content="[^"]+">/);
  assert.match(html, /<link rel="icon" href="favicon.svg"/);
  for (const el of ['header', 'nav', 'main', 'section', 'footer']) assert.match(html, new RegExp(`<${el}[\\s>]`));
});

test('every in-page link resolves to an id, ids are unique', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids.filter((v, i) => ids.indexOf(v) !== i), []);
  const targets = [...html.matchAll(/href="#([^"]*)"/g)].map((m) => m[1]);
  assert.ok(targets.length > 0);
  for (const t of targets) assert.ok(ids.includes(t), `missing id for #${t}`);
});

test('every inline svg is aria-hidden', () => {
  const svgs = html.match(/<svg[^>]*>/g) || [];
  assert.ok(svgs.length > 0);
  for (const s of svgs) assert.match(s, /aria-hidden="true"/, s);
});

test('only Google Fonts as external requests', () => {
  const urls = [html, css, js].join('\n').match(/https?:\/\/[^\s"')]+/g) || [];
  for (const u of urls) {
    assert.match(u, /^https:\/\/fonts\.(googleapis|gstatic)\.com/, u);
  }
});

test('no jargon, prices or emoji in visible copy', () => {
  // "Finds an older model's." is spec copy about a machine model, not jargon.
  const copy = visibleText.replace("an older model's", '');
  assert.doesNotMatch(copy, /\b(RAG|LLM|models?|vectors?|pipelines?)\b/i);
  assert.doesNotMatch(visibleText, /\$\s?\d|\bprice|\bper month/i);
  assert.doesNotMatch(html, /\p{Extended_Pictographic}/u);
});

test('html tags are balanced', () => {
  const voids = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'path', 'rect', 'circle']);
  const body = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '<script></script>');
  const stack = [];
  const problems = [];
  for (const m of body.matchAll(/<(\/?)([a-zA-Z][\w-]*)[^>]*?(\/?)>/g)) {
    const [, close, rawName, selfClose] = m;
    const name = rawName.toLowerCase();
    if (name === '!doctype') continue;
    if (close) {
      const top = stack.pop();
      if (top !== name) problems.push(`expected </${top}> got </${name}> at ${m.index}`);
    } else if (!voids.has(name) && !selfClose) stack.push(name);
  }
  assert.deepEqual(problems, []);
  assert.deepEqual(stack, []);
});

test('hero ticket buttons are decorative', () => {
  const row = html.match(/<div class="ticket__actions"([^>]*)>([\s\S]*?)<\/div>/);
  assert.ok(row, 'ticket__actions row');
  assert.match(row[1], /aria-hidden="true"/);
  const buttons = [...row[2].matchAll(/<button([^>]*)>([^<]*)<\/button>/g)];
  assert.deepEqual(buttons.map((b) => b[2]), ['Approve', 'Send back']);
  for (const [, attrs] of buttons) {
    assert.match(attrs, /type="button"/);
    assert.match(attrs, /tabindex="-1"/);
  }
});
