# LineReady Spec Conformance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring the existing LineReady page into full conformance with `PROMPT.md`, and leave behind a dependency-free test suite that proves it (the spec's "validate, check links, test tabs with keyboard" checklist, automated).

**Architecture:** The site (`index.html`, `styles.css`, `main.js`, `favicon.svg`) already exists and matches most of the spec. This plan adds `tests/` — a tiny Chrome DevTools Protocol driver (`tests/cdp.mjs`, Node built-ins only: `child_process`, global `WebSocket`) and `node:test` suites — then fixes each gap found by a failing test. The site itself stays no-build, no-npm; tests are dev-only and need no `package.json`.

**Tech Stack:** Plain HTML/CSS/vanilla JS; Node 22 `node:test`; headless Chromium (`chrome-headless-shell`, path from `$CHROME`, default `~/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`).

**Spec:** `PROMPT.md`

## Global Constraints

- Plain HTML, CSS and vanilla JavaScript. No framework, no build step, no npm.
- Only external request allowed: Google Fonts (Barlow 400/500/600, Barlow Condensed 500/600/700).
- All icons are inline stroke SVG (`aria-hidden="true"`). No emoji.
- Never use AI or software jargon ("RAG", "LLM", "model", "vector", "pipeline") anywhere on the page.
- Copy is final; use it verbatim. No statistics, customer logos, testimonials or prices.
- h1 `clamp(48px, 6vw, 84px)` lh .98 max-width 13ch; h2 `clamp(40px, 4.5vw, 60px)` lh 1; small h2 `clamp(34px, 3.6vw, 46px)`; h3 20–24px Barlow 600.
- Side padding 32px (20px under 600px). Content max-width 1200px.
- Focus ring: 3px `--stamp` outline, 3px offset. Text contrast ≥ 4.5:1. Touch targets ≥ 44px. 320–1600px, no horizontal scroll.
- Hero ticket buttons decorative: `tabindex="-1"`, `aria-hidden` on the button row.

## Review Focus

1. Page with JavaScript disabled — all four role panels visible, tab row hidden (pinned in Task 1).
2. Viewport 320px wide — no horizontal scroll, ticket/stamp don't overflow (pinned in Task 1, re-run in Task 4).
3. Keyboard user tabbing through the hero — must not land on the decorative Approve/Send back (pinned in Task 2).
4. `prefers-reduced-motion: reduce` — no ticket/stamp animation, compare bars still reach full width when in view (pinned in Task 1).
5. Touch on phone — contact email/phone links and the logo link ≥ 44px tall (pinned in Task 4).

---

### Task 1: Test harness and baseline conformance suite

**Files:**
- Create: `tests/cdp.mjs`, `tests/static.test.mjs`, `tests/browser.test.mjs`
- Modify: `README.md` (add "Run the checks" section: `node --test tests/`)

**Interfaces:**
- Produces: `tests/cdp.mjs` exports `async function openPage({ width = 1280, height = 900, js = true, reducedMotion = false } = {}) -> Page` where `Page` has `eval(expr: string) -> Promise<any>` (Runtime.evaluate, `returnByValue`, `awaitPromise`), `key(key: string) -> Promise<void>` (dispatches keyDown/keyUp; supports `Tab`, `ArrowRight`, `ArrowLeft`, `Home`, `End`), `close() -> Promise<void>`. Loads `file://<repo>/index.html` and waits for `load`. Launch one browser per `openPage` (simplicity over speed).
- Produces: `tests/static.test.mjs` helper `readSite(name) -> string` (local to file).

- [ ] **Step 1: Write `tests/static.test.mjs`** (string/regex checks on source files)
  - `one h1`; `lang="en"`; title exactly `LineReady — work orders from your own manuals`; theme-color `#1C2329`; `og:title`, `og:description`, meta description present; `favicon.svg` linked.
  - every `href="#x"` has a matching `id="x"`; no duplicate ids.
  - every `<svg` in index.html contains `aria-hidden="true"`.
  - external URLs in index.html/styles.css/main.js are only `fonts.googleapis.com`/`fonts.gstatic.com` (ignore `mailto:`, `tel:`, `http://www.w3.org` namespaces).
  - visible text (tags stripped) contains none of `/\b(RAG|LLM|model|vector|pipeline)\b/i` and no `$` price.
  - no emoji (`/\p{Extended_Pictographic}/u`).
  - HTML well-formedness: a stack-based tag balance check over non-void elements reports zero mismatches.
- [ ] **Step 2: Write `tests/browser.test.mjs`** using `openPage`
  - heading order: no level skipped going down (h1→h2→h3).
  - tabs: with JS, tablist visible, one panel shown; focus tab 1 then `ArrowRight` selects/focuses "Supervisor"; `End` → "QA & safety"; `ArrowRight` wraps to "Technician"; `Home` → "Technician"; `ArrowLeft` from Technician → "QA & safety"; only selected tab has `tabIndex 0`; panel `hidden` matches.
  - no JS (`js:false`): tablist hidden, 4 panels visible.
  - for widths 320, 375, 600, 900, 1280, 1600: `document.documentElement.scrollWidth <= innerWidth`.
  - reduced motion: ticket `getAnimations().length === 0`; after `scrollIntoView` of `#compare` and a 300ms wait, the "With LineReady" bar span width ≈ 40% of track.
  - focus ring: focused nav link computed `outlineWidth === '3px'`, `outlineOffset === '3px'`, outline color `rgb(31, 78, 140)`.
- [ ] **Step 3: Write `tests/cdp.mjs`** to the interface above (spawn with `--headless --remote-debugging-port=0 --user-data-dir=<mkdtemp>`, read `DevTools listening on (ws://\S+)` from stderr, `Target.createTarget` + `Target.attachToTarget {flatten:true}`; `Emulation.setDeviceMetricsOverride`, `Emulation.setScriptExecutionDisabled` when `js:false`, `Emulation.setEmulatedMedia {features:[{name:'prefers-reduced-motion', value:'reduce'}]}`, then `Page.navigate`).
- [ ] **Step 4: Run** `node --test tests/ 2>&1 | tail -20`
  Expected: suites run; the baseline either passes or fails only on gaps owned by Tasks 2–4. A failure elsewhere is a site bug: fix in this task (ledger a ruling).
- [ ] **Step 5: Commit** `test: add dependency-free conformance suite`

### Task 2: Decorative ticket buttons

**Files:** Modify `index.html:71`, `styles.css:124-129`; Test `tests/browser.test.mjs`, `tests/static.test.mjs`

- [ ] **Step 1: Failing tests**
  - static: the `.ticket__actions` element has `aria-hidden="true"` and contains exactly two `<button` elements, each with `tabindex="-1"` and `type="button"`, texts "Approve" and "Send back".
  - browser: pressing `Tab` 12 times from page start never puts focus inside `.ticket`.
- [ ] **Step 2: Run** `node --test tests/` — Expected: the static test FAILS (spans, no aria-hidden).
- [ ] **Step 3: Implement** — `<div class="ticket__actions" aria-hidden="true"><button type="button" tabindex="-1">Approve</button><button type="button" tabindex="-1">Send back</button></div>`; change CSS selectors from `span` to `button`, add `font: inherit; background: transparent; color: var(--ink); cursor: default;` (first-child keeps ink fill).
- [ ] **Step 4: Run** `node --test tests/` — Expected: PASS.
- [ ] **Step 5: Commit** `fix: make hero ticket buttons decorative per spec`

### Task 3: Type scale

**Files:** Modify `styles.css` (`.band h2`, `.contact h2`, `.panel h3`); Test `tests/browser.test.mjs`

- [ ] **Step 1: Failing tests** at width 1600 (where clamps max out) and 320 (where they floor):
  - `.band h2` font-size 60px @1600, 40px @320; weight 600; line-height = font-size (lh 1).
  - `#contact h2` font-size 60px @1600, 40px @320; weight 700.
  - `.panel h3` font-family starts with `Barlow,` (not Condensed), weight 600, size between 20 and 24px.
  - every `h3` on the page: computed size 20–24px.
  - `h1` 84px @1600, 48px @320.
- [ ] **Step 2: Run** — Expected: FAIL on band h2 (52px), contact h2 (76px), panel h3 (36px condensed).
- [ ] **Step 3: Implement** — `.band h2 { font-size: clamp(40px, 4.5vw, 60px); line-height: 1; }` keep weight 600; `.contact h2 { font-size: clamp(40px, 4.5vw, 60px); line-height: 1; }`; `.panel h3 { font-family: var(--body); font-weight: 600; font-size: 24px; line-height: 1.2; }`.
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Commit** `fix: align band, contact and panel headings to the spec type scale`

### Task 4: Small-screen padding and touch targets

**Files:** Modify `styles.css` (media query, `.brand`, `.contact__act p a`); Test `tests/browser.test.mjs`

- [ ] **Step 1: Failing tests**
  - `.wrap` computed `paddingLeft` = `20px` at widths 320 and 599; `32px` at 600, 700 and 1280.
  - at width 375, every visible `a, button` (excluding the skip link and anything inside `[aria-hidden="true"]`) has `getBoundingClientRect().height >= 44`.
- [ ] **Step 2: Run** — Expected: FAIL (padding 20px at 600/700; brand and contact links < 44px).
- [ ] **Step 3: Implement** — split media query: `@media (max-width: 599px) { :root { --pad-x: 20px; } }`, keep the other stacking rules at 700px; `.brand { min-height: 44px; }`; `.contact__act p a { display: inline-flex; align-items: center; min-height: 44px; }` (drop the `<br>` reliance by making `.contact__act p` a flex column, centered).
- [ ] **Step 4: Run** `node --test tests/` — Expected: all suites PASS, including the 320–1600 no-scroll test.
- [ ] **Step 5: Commit** `fix: 20px gutter under 600px and 44px touch targets`
