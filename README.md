# LineReady website (Next.js)

Single-page marketing site for LineReady.

## Stack

- **Next.js 16** (App Router, Turbopack), TypeScript, static export (`output: 'export'`)
- **CSS Modules** per component, plus design tokens in `app/globals.css`
- **Fonts:** Bricolage Grotesque (headings, 800), Instrument Sans (body), IBM Plex Mono (small labels), self-hosted through Fontsource
- **Lenis** smooth scrolling, **GSAP + ScrollTrigger** for word-by-word heading reveals and rise-in on scroll, magnetic buttons
- No analytics, no trackers, no backend. The walkthrough form opens the visitor's email app with a pre-filled message.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```

`npm test` builds the site and checks it in headless Chromium against the rules in `PROMPT.md` (one h1, 44px touch targets, no horizontal scroll from 320px, keyboard tabs, reduced motion, no-JavaScript fallback). It needs a Chromium; set `CHROME` to its path if it isn't the Playwright default.

## Deploy

**Vercel:** import the repo; framework preset Next.js; no settings needed.
**Netlify or GitHub Pages:** run `npm run build` and publish the `out` folder.

Point lineready.ai at the host when you buy it.

## Where things are

| File | What it is |
|---|---|
| `app/page.tsx` | Section order |
| `app/globals.css` | Colors, type scale, buttons, chips, motion hooks |
| `components/Nav.tsx` | Glass pill nav that turns into a dark island showing the current section |
| `components/Hero.tsx` + `Device.tsx` | Headline and the shop-tablet work order that plays on load |
| `components/Marquee.tsx` | Two scrolling rows of sample requests |
| `components/Problem.tsx` | Shared-drive search card with two tabs |
| `components/How.tsx` | Four steps beside a sticky tablet that changes with scroll |
| `components/Proof.tsx` | "Every line has a receipt" source card |
| `components/Sections.tsx` | Two ways, plant types + CMMS, on site + won't do, pilot |
| `components/Roles.tsx` | Accessible role tabs (arrow keys, Home, End) |
| `components/Join.tsx` | Dark walkthrough band with form, and the footer |
| `components/Motion.tsx` | Lenis + GSAP setup; disabled when reduced motion is on |

## Editing copy

All wording lives in the component files as plain text or small arrays at the top of each file. Machine names, manual text and work order numbers on the page are samples and are labelled as such.

## Accessibility

Skip link, visible focus rings, keyboard tabs (WAI-ARIA pattern), labelled form fields, `prefers-reduced-motion` turns off smooth scroll, reveals, the marquee and the tablet animation. Content is visible without JavaScript.
