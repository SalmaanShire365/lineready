# LineReady Next.js Site Conformance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring the restored Next.js LineReady site into conformance with `PROMPT.md`'s Rules and section specs, proven by a browser test suite that runs against the static export.

**Architecture:** The site is complete and builds clean (`next build`, TypeScript passes). A probe of the built page at 320/375/1280px found three gaps: ~15 controls under 44px, an email link clipped at 320px, and Roles tabs whose `aria-controls` point at panels that don't exist (only the active panel renders). This plan adds a test harness (static file server + the existing CDP driver from `tests/cdp.mjs`, Node built-ins only), pins the spec's Rules as tests, then fixes each gap test-first. No new dependencies.

**Tech Stack:** Next.js 16 App Router, TypeScript, CSS Modules; Node 22 `node:test`; headless Chromium via `$CHROME` (default Playwright `chromium_headless_shell-1255` path).

**Spec:** `PROMPT.md`

## Global Constraints

- Next.js 16 App Router + TypeScript, `output: 'export'`. CSS Modules per component, tokens in `app/globals.css`. "No other dependencies, no analytics."
- "No statistics, testimonials, customer logos or prices. Label every sample."
- "Touch targets at least 44px, visible focus, one h1, no horizontal scroll from 320px up."
- "Everything off under `prefers-reduced-motion`; content visible without JS (hiding is gated on a `motion` class added by JS)."
- Roles: "WAI-ARIA tabs with arrow keys".
- Nav: "Under 900px the island appears only in compact mode; under 520px it shows just the logo and 'Book'."
- "Validate the build, test tabs with the keyboard, and check reduced motion."

## Review Focus

1. Keyboard user on the Problem card's "Shared drive / Past work orders" toggle — it is marked `role="tab"`, so arrow keys should move between the two (pinned in Task 2).
2. Compact nav — hidden pill links must not take focus, and the island's "Book" must not take focus before compact mode (pinned in Task 4).
3. Visitor with reduced motion and JS on — no `motion` class, hero tablet shows the final signed stage, marquee not animating (pinned in Task 1).
4. Long email address in narrow viewports — must wrap, never be clipped by `overflow-x: clip` (pinned in Task 3).
5. JS disabled — every `data-rise`/`data-words` element visible, first Roles panel visible (pinned in Task 1).

---

### Task 1: Harness and Rules suite against the static export

**Files:**
- Create: `tests/serve.mjs`, `tests/site.test.mjs`
- Modify: `tests/cdp.mjs` (page URL becomes an option), `package.json` (add `"test"` script), `README.md` (document `npm test`)
- Delete: `tests/static.test.mjs`, `tests/browser.test.mjs` (they test the removed plain-HTML site)

**Interfaces:**
- Produces: `tests/serve.mjs` → `export async function serve(root: string) -> { url: string, close(): Promise<void> }` — `node:http` static server on `127.0.0.1:0` serving `root` (default `index.html` for `/`, content types for html/js/css/svg/woff2/txt).
- Produces: `tests/cdp.mjs` → `openPage({ url, width = 1280, height = 900, js = true, reducedMotion = false })`, same `eval`/`key`/`close` as today; `url` is required.
- Produces: `tests/site.test.mjs` helpers `withPage(opts, fn)` and module-level `before`/`after` starting `serve('out')`; later tasks append tests to this file using them.
- Produces: `package.json` script `"test": "next build && node --test \"tests/*.test.mjs\""`.

- [ ] **Step 1: Write `tests/site.test.mjs`** with these tests (all at 1280×900 unless stated):
  - `one h1` — `document.querySelectorAll('h1').length === 1`.
  - `heading levels never skip going down`.
  - `no prices, statistics or testimonials in copy` — `document.body.innerText` doesn't match `/\$\s?\d|\bper (month|year)\b|\d+\s?%|testimonial/i`, excluding the compare bars (they have no text).
  - `samples are labelled` — body text includes "Machines, manual text and work orders shown on this page are samples." and "illustrative".
  - `no horizontal scroll` for widths 320, 375, 520, 900, 1280, 1600 — `scrollWidth <= innerWidth` AND no element outside `[aria-label="Sample requests"]` has `getBoundingClientRect().right > innerWidth + 1`.
  - `content visible without JS` (`js:false`) — html lacks class `motion`; every `[data-rise]` has computed opacity `1`; `#panel-tech` visible.
  - `reduced motion turns motion off` (`reducedMotion:true`) — no `motion` class on html; html lacks class `lenis`; marquee `ul` computed `animationName === 'none'`; hero tablet shows "Approved after opening 2 sources" with its sign block opacity `1` after 300ms.
  - `role tabs follow the WAI-ARIA keyboard pattern` — focus `#tab-tech`; ArrowRight→Supervisor, End→QA & safety, ArrowRight wraps→Technician, ArrowLeft→QA & safety, Home→Technician; each time exactly one `aria-selected="true"`, it alone has `tabIndex 0`, and it has focus.
  - `role tabs control panels that exist` — every `[role=tab]` `aria-controls` resolves to an element with `role="tabpanel"`; exactly one tabpanel per tablist is visible.
  - `touch targets are at least 44px` at 375 and 1280 — every visible `a, button, select, input` (not `.skip`, not inside `[aria-hidden="true"]`, computed visibility not hidden) has height ≥ 44.
  - `walkthrough form shows a status after submit` — set `#join-email` to `a@b.co` (dispatch `input`), call `form.requestSubmit()`, wait 200ms; `[role=status]` text is "Your email app should open with a message ready to send." (The mailto navigation itself isn't observable in headless Chromium; the mailto URL is covered by reading `Join.tsx` in review.)
  - `visible focus ring` — Tab twice from load; focused element computed `outlineStyle !== 'none'` and `outlineWidth !== '0px'`.
- [ ] **Step 2: Run** `npm test` before writing serve.mjs — Expected: FAIL, module not found `./serve.mjs`.
- [ ] **Step 3: Implement `serve(root)`** and change `openPage` to take `url`; delete the two old test files; add the `test` script.
- [ ] **Step 4: Run** `npm test` — Expected: build passes; the suite runs; the failures are exactly `role tabs control panels that exist` (Task 2), `touch targets…` ×2 and `no horizontal scroll at 320px` (Task 3). Anything else failing is a finding: fix in this task with a ledgered ruling.
- [ ] **Step 5: Commit** `test: browser suite for PROMPT.md rules against the static export`. (Task-done for this task runs only the tests that should pass: `node --test --test-name-pattern="^(?!role tabs control|touch targets|no horizontal scroll at 320)" "tests/*.test.mjs"` after `next build`.)

### Task 2: Tabs that are real tabs (Roles and the Problem toggle)

**Files:** Modify `components/Roles.tsx`, `components/Problem.tsx`; Test `tests/site.test.mjs`

**Interfaces:** Consumes `withPage` from Task 1.

- [ ] **Step 1: Failing test** `problem toggle follows the tabs keyboard pattern` — focus the "Shared drive" tab; ArrowRight selects and focuses "Past work orders" and the panel lists "WO-26-0056  Star wheel replaced"; ArrowLeft goes back; only the selected tab has `tabIndex 0`; both tabs' `aria-controls` resolve to a `role=tabpanel`.
- [ ] **Step 2: Run** `npm test` — Expected: FAIL on this test and on `role tabs control panels that exist`.
- [ ] **Step 3: Implement**
  - Roles: render all four panels (`id="panel-<id>"`, `role="tabpanel"`, `aria-labelledby`), with `hidden={i !== idx}` on inactive ones; keep markup/classes per panel as today.
  - Problem: give tabs `id="ptab-<key>"`, `aria-controls="ppanel-<key>"`, roving `tabIndex`, ArrowLeft/ArrowRight/Home/End handler (same shape as Roles' `onKey`); render both panels with `hidden` on the inactive one.
- [ ] **Step 4: Run** `npm test` — Expected: both tests PASS; remaining failures only Task 3's.
- [ ] **Step 5: Commit** `fix: complete WAI-ARIA tabs for roles and the problem toggle`

### Task 3: 44px touch targets and no clipped email at 320px

**Files:** Modify `components/Nav.module.css`, `components/Problem.module.css`, `components/Roles.module.css`, `components/Join.module.css`; Test `tests/site.test.mjs`

- [ ] **Step 1: Failing test** — the Task 1 touch-target and 320px tests are the RED; add `compact nav "Book" pill is at least 44px` (scroll to `#roles`, wait 600ms, `.mini` link — select by `a[href="#contact"]` inside `nav[aria-label=Main]` — height ≥ 44 at 1280 and 375).
- [ ] **Step 2: Run** `npm test` — Expected: FAIL on touch targets (375, 1280), 320px scroll, compact Book.
- [ ] **Step 3: Implement** (values pinned):
  - Nav: `.brand { min-height: 44px; }`; `.link { min-height: 44px; display: inline-flex; align-items: center; }` with `.island { height: 48px; }` (border 1px each side leaves 46px); `.mini { min-height: 44px; }`.
  - Problem: `.seg button { min-height: 44px; }`.
  - Roles: `.tab { min-height: 44px; }`.
  - Join: `.direct a, .footer a { display: inline-flex; align-items: center; min-height: 44px; }`, `.fLogo { min-height: 44px; }`, `.direct a { overflow-wrap: anywhere; }`, and let `.direct` wrap (no nowrap).
- [ ] **Step 4: Run** `npm test` — Expected: PASS, all tests.
- [ ] **Step 5: Commit** `fix: 44px touch targets and wrap the contact email at 320px`

### Task 4: Nav under 520px shows the logo and "Book"; compact focus order

**Files:** Modify `components/Nav.tsx`, `components/Nav.module.css`; Test `tests/site.test.mjs`

- [ ] **Step 1: Failing tests**
  - `nav CTA reads "Book" under 520px` — at 375 (top of page) the header's right CTA `innerText.trim() === 'Book'`; at 1280 it is `Book a walkthrough`.
  - `compact nav keeps focus off hidden controls` — at 1280: before scrolling, the island's Book link has `tabIndex -1`; after scrolling to `#roles` + 600ms, every pill link (`nav[aria-label=Main] a[href="#how"]` etc.) has computed visibility `hidden` and the island Book link has `tabIndex 0`.
- [ ] **Step 2: Run** `npm test` — Expected: FAIL on the 520px CTA test (currently font-size 0, innerText is "Book a walkthrough").
- [ ] **Step 3: Implement** — CTA content becomes `<span className={s.long}>Book a walkthrough</span><span className={s.short}>Book</span>` + arrow; `.short { display: none }`; under 520px `.long { display: none } .short { display: inline }` and drop the `font-size: 0` rule (restore normal padding `6px 8px 6px 16px`).
- [ ] **Step 4: Run** `npm test` — Expected: PASS, all tests.
- [ ] **Step 5: Commit** `fix: nav shows "Book" under 520px`
