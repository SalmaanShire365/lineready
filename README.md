# LineReady website

A single-page marketing site. Plain HTML, CSS and JavaScript: no build step, no dependencies.

## Files

- `index.html`: the page
- `styles.css`: design tokens and layout
- `main.js`: role tabs (keyboard accessible) and the compare bars
- `favicon.svg`: logo mark
- `PROMPT.md`: the full build spec, to regenerate or change the site with Claude Code

## Preview locally

Open `index.html` in a browser, or run a small server from this folder:

```
python -m http.server 8000
```

then visit http://localhost:8000.

## Run the checks

The `tests/` folder checks the page against `PROMPT.md` (links, headings, copy rules, keyboard tabs, no-JavaScript fallback, layout from 320px to 1600px). It needs Node 22 and a headless Chromium; set `CHROME` to its path if it isn't the Playwright default.

```
node --test 'tests/*.test.mjs'
```

The tests are for development only; the site itself still has no build step or dependencies.

## Deploy

**GitHub Pages:** push this folder to a repo, then Settings → Pages → Deploy from branch → `main` / root.

**Netlify:** drag this folder onto app.netlify.com/drop.

To use a custom domain later (for example lineready.ai), add it in the host's domain settings and point the domain's DNS records at the host.

## Before sharing

- The page lists a personal email and phone number in the contact section.
- Claims are kept to what the product is designed to do. Update the "Stays on site" and roles copy as features are proven.
