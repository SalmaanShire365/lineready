# Build prompt: LineReady site (Next.js, reference-style)

Paste everything below the line into Claude Code from an empty folder.

---

Build a single-page marketing site for **LineReady**: a product for maintenance teams at small and mid-size manufacturing plants. A technician describes a problem in plain words; LineReady drafts a corrective work order from the plant's own manuals, past work orders and lockout procedures, links every statement to its source, flags what it can't back up, and waits for a supervisor to sign. It is designed to run on a computer inside the plant. Audience is non-technical (maintenance managers, plant managers, owners): no AI jargon anywhere.

## Stack

Next.js 16 App Router + TypeScript, `output: 'export'`. CSS Modules per component and tokens in `app/globals.css`. Fonts self-hosted via Fontsource: Bricolage Grotesque Variable (headings, weight 800, letter-spacing about -0.045em), Instrument Sans Variable (body 17px), IBM Plex Mono (12px labels). Lenis smooth scroll driven by the GSAP ticker; GSAP ScrollTrigger for reveals. No other dependencies, no analytics.

## Tokens

bg `#f6f7f3`, surface `#fff`, surface-2 `#eef2ee`, ink `#0a1416`, ink-2 `#26353a`, muted `#5a6b69`, on-ink `#f6f7f3`, line `#dde4de`, line-strong `#c6d0c8`, saffron `#b86e00` (accent text on light), saffron-bright `#f2a33a` (fills, accent on dark), saffron-soft `#fdf0db`, verdigris `#0e7a70` / soft `#e1f2ef` (sources, checked), coral `#c2412b` / soft `#fbe7e3` (problems). Pill buttons (radius 999px) with a 34px arrow circle at the right end; cards radius 16px with layered soft shadows; max width 1200px; nav height 68px.

## Motion

- Headings with `data-words` split into words and slide up from a mask, staggered (expo out).
- Elements with `data-rise` fade up 28px on first view.
- Buttons with `data-magnet` drift toward the pointer, spring back on leave.
- Everything off under `prefers-reduced-motion`; content visible without JS (hiding is gated on a `motion` class added by JS).

## Sections (in order)

1. **Nav**: logo left; centered glass pill with links (How it works, Sources, Roles, On site, Pilot); dark pill CTA "Book a walkthrough" right. After 60% of a screen, the pill turns into a dark compact island showing the current section name (scrollspy) and a saffron "Book" pill; the right CTA fades out. Under 900px the island appears only in compact mode; under 520px it shows just the logo and "Book".
2. **Hero**: mono tag with green dot "Booking pilot walkthroughs now". H1 "Say what's wrong on the line. Get back a work order ready to sign." with the second sentence in saffron. Lede, ink CTA "Book a walkthrough", ghost CTA "See one work order, two ways", plant-type pills. Right: a phone-sized shop tablet (dark bezel, camera pill) showing a sample work order that plays once on load through 4 stages: request typed, draft with causes and source chips (Manual 6.2, WO-26-0056), checks turn green with the third cause flagged "Needs a person" plus lockout ECP-CAP-03 attached, then a dark "Supervisor: Approved after opening 2 sources / Signed" bar. Dotted grid background fading out; warm saffron glow behind the device.
3. **Marquee**: two rows of sample request cards (machine, line, quoted request, status chip: Signed / N sources / Needs a person / Sent back) scrolling in opposite directions, edge-faded, pause on hover. Caption: sample requests, illustrative.
4. **Problem**: "Most breakdowns have happened before. Finding the last fix is the slow part." Right: a search card "capper jam line 3" with a segmented toggle "Shared drive / Past work orders" listing messy results with coral notes (Older model, Duplicate, Fix not recorded) and one green "The useful one".
5. **How it works**: "From a jammed capper to a signed work order." Four tall steps on the left (left rule turns saffron for the active one); a sticky tablet on the right shows the stage matching the step in view; progress dashes under it. On mobile the tablet sits above the steps.
6. **Sources** (white band): "Every line has a receipt." Three numbered points (Cited to the page, Lockout as written, Gaps said out loud) beside a sticky receipt card: claim, source document and section, quoted manual line with the key phrase highlighted, then rows for a sourced cause, a flagged cause and the lockout procedure.
7. **Two ways**: "One work order, two ways." Light card "Today" (5 hand-offs) vs dark card "With LineReady" (4 steps, sourced), each step with a mono role label, a bar at the bottom (100% grey vs 40% saffron), and a note that it's an illustration, not data.
8. **Roles**: segmented tabs with count badges (Technician, Supervisor, Maintenance manager, QA & safety; WAI-ARIA tabs with arrow keys). Panel: dark card with kicker, title, body and "Sees first"; 2-column list of four check-marked items.
9. **Plants + CMMS** (surface-2 band): four plant cards (Food & beverage, Packaging, Metal fabrication, Plastics & molding), then a card "LineReady doesn't replace your maintenance system" with a 3-node flow: Floor request → LineReady (dark) → Your CMMS.
10. **On site**: "Built to stay in your building." Three fact rows with soft-green icon tiles; sticky dark card "What LineReady won't do" with four circle-slash items.
11. **Pilot** (white band): three phase cards (Weeks 1–2 Set up, Weeks 3–6 Real requests [dark, badge "Most of the pilot"], Weeks 7–8 Review), each with three check-marked points. **No prices.**
12. **Walkthrough** (dark band): "Bring one line. We'll show you the rest." (second sentence in saffron-bright). Form: role select ("I'm a" Maintenance manager / Plant manager / Owner / Supervisor or technician / Something else), email input, saffron submit "Book a walkthrough". Submit opens a pre-filled `mailto:salmaanshire@gmail.com` and shows a status line. Below: email and `tel:+19522125131` (952-212-5131) as text links.
13. **Footer**: logo, one-line description with Shakopee, Minnesota; Explore links; Contact; mono bottom row "© 2026 LineReady" and "Machines, manual text and work orders shown on this page are samples."

## Rules

No statistics, testimonials, customer logos or prices. Label every sample. Touch targets at least 44px, visible focus, one h1, no horizontal scroll from 320px up. Validate the build, test tabs with the keyboard, and check reduced motion.
