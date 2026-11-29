# Build prompt: LineReady marketing site

Paste everything below the line into Claude Code (or any coding agent) from an empty folder.

---

Build a single-page marketing website for **LineReady**, a product for maintenance teams at small and mid-size manufacturing plants. LineReady takes a problem described in plain words on the plant floor, drafts a corrective maintenance work order from the plant's own manuals, past work orders and lockout procedures, links every statement to its source, flags anything it can't back up, and waits for a supervisor to approve. It is designed to run on a computer inside the plant.

The audience is **non-technical**: maintenance managers, plant managers and owners. Never use AI or software jargon (no "RAG", "LLM", "model", "vector", "pipeline") anywhere on the page.

## Stack and files

- Plain HTML, CSS and vanilla JavaScript. No framework, no build step, no npm.
- Files: `index.html`, `styles.css`, `main.js`, `README.md` (how to preview and deploy to GitHub Pages or Netlify), `favicon.svg`.
- Only external request allowed: Google Fonts (Barlow 400/500/600, Barlow Condensed 500/600/700). No analytics, no trackers, no CDNs, no images from the web.
- All icons are inline stroke SVG (`aria-hidden="true"`). No emoji.

## Design system

Look: plant-floor signage. Concrete grey ground, safety-tag yellow, stamp blue, painted-steel ink. Condensed road-sign type for headings.

| Token | Value | Use |
|---|---|---|
| `--ground` | `#E9EBEA` | page background (concrete) |
| `--paper` | `#FFFFFF` | cards, white bands |
| `--ink` | `#1C2329` | text, dark band, primary buttons |
| `--ink-2` | `#2E3740` | body text on light |
| `--muted` | `#535D65` | secondary text (passes 4.5:1 on ground) |
| `--rule` | `#C9CDCC` | dividers |
| `--rule-2` | `#DDE0DF` | light dividers, bar tracks |
| `--tag` | `#F5C518` | safety yellow: fills only, never text on light |
| `--tag-soft` | `#FFF6D1` | lockout callouts |
| `--stamp` | `#1F4E8C` | links, numbers, source chips text |
| `--stamp-soft` | `#EEF2F7` | source chip background |
| `--grey-mark` | `#9AA3A9` | "today" accents, dashed borders, arrows |

- Fonts: headings `Barlow Condensed` 700 (600 in the dark band), body `Barlow` 400/500/600 at 18px, line-height 1.55.
- Type scale: h1 `clamp(48px, 6vw, 84px)` line-height .98, max-width 13ch; h2 `clamp(40px, 4.5vw, 60px)` line-height 1; small h2 `clamp(34px, 3.6vw, 46px)`; h3 20–24px Barlow 600.
- Layout: content max-width 1200px, side padding 32px (20px under 600px). Sections 88–104px vertical padding. Left-aligned throughout.
- Radius: 4px buttons and chips, 6px cards. One shadow only, on the hero ticket.
- Avoid: gradient washes, left-border cards, all-caps eyebrow labels, emoji, arrows appended to button text, identical rounded card grids with soft shadows.

## Sections, in order (copy is final; use it verbatim)

1. **Header**: logo (28×28 yellow rounded square with three ink lines of decreasing length stacked bottom-up, like a list) + "LineReady" in Barlow Condensed 700 28px. Nav links: How it works (#how), Who it's for (#roles), Stays on site (#private), Pilot (#pilot), and a dark button "Book a walkthrough" (#contact). Nav wraps on small screens.

2. **Hero** (#top), two columns that stack under ~900px:
   - h1: "Say what's wrong on the line. Get back a work order ready to sign."
   - p: "LineReady reads your plant's own manuals, past work orders and lockout procedures, writes the work order, and shows where every line came from. It's built to run on a computer inside your building."
   - Buttons: yellow "Book a walkthrough" (#contact); outlined "See one work order, two ways" (#compare).
   - Small muted line: "For maintenance teams at small and mid-size plants."
   - Right column: **a paper work-order ticket** (white, max-width 460px, rotated -1.5deg, punched hole at top center, shadow). Contents: header "Work order" + muted "Sample"; muted "Request from 2nd shift"; bold quote "“Line 3 capper keeps jamming.”"; 2-column grid Machine: Capper CAP-301 / Location: Line 3, Bay 2; "Likely causes" with three rows: "Cap chute out of alignment" → blue "Manual 6.2"; "Worn star wheel" → blue "WO-26-0056"; "Cap supplier lot" → muted "Needs a person" (this row has a dashed grey border instead of a fill); a soft-yellow lockout callout with a padlock icon: "Lockout: your procedure ECP-CAP-03, attached as written"; two buttons "Approve" (dark) and "Send back" (outlined). A rotated blue rubber stamp overlaps the top right: "Checked" / "against your files".
   - The whole ticket is `role="img"` with an aria-label describing it; its buttons are decorative (`tabindex="-1"`, `aria-hidden` on the button row).
   - One page-load moment only: the ticket rises in (0.7s), then the stamp thuds on (0.35s, 0.8s delay). Respect `prefers-reduced-motion` (no animation).

3. **Source trail** (aria-label "Where a work order's facts come from"): one white card, three cells separated by grey "›" arrows. "From the floor" → "“Capper keeps jamming”". "Pulled from your files" → chips: "Manual, section 6.2", "WO-26-0056", "Repair history, CAP-301" (blue on stamp-soft), "Lockout ECP-CAP-03" (ink on tag-soft). "Checked, then signed" → "Supervisor approves". Stacks vertically on mobile (arrows rotate 90°).

4. **Dark band** (ink background): h2 "Most breakdowns have happened before. Finding the last fix is the slow part." Paragraphs (color `#D5DADD`): "Manuals sit in binders, on a shared drive and in someone's email. Past work orders live in a system nobody enjoys searching." / "Each shift writes work orders its own way, so the next tech starts from scratch." / "And when your most experienced tech retires, much of what they know leaves with them."

5. **Compare** (#compare): h2 "One work order, two ways"; p "The same jammed capper, from the first call to a signed work order." Two white cards side by side:
   - "Today" (6px grey top border). Ordered steps, each with a muted role label column (104px) and text: Technician: "Radios the supervisor. Nobody remembers the last time this happened." / Supervisor: "Searches the shared drive for the capper manual. Finds an older model's." / Supervisor: "Digs through past work orders by date, not by fault." / Technician: "Types the work order from memory. The lockout procedure is looked up separately." / Supervisor: "Catches a missing step and sends it back." Bar: full width grey. Caption: "Many hand-offs, written from memory".
   - "With LineReady" (6px yellow top border). Technician: "Types “Line 3 capper keeps jamming” at the shop terminal." / LineReady: "Drafts the work order from the right manual and past repairs, each cause with its source." / LineReady: "Attaches your lockout procedure as written. Flags what it can't back up." / Supervisor: "Opens each source, checks the flagged items, and signs." Bar: 40% yellow. Caption: "Fewer hand-offs, every line sourced".
   - Footnote: "An illustration of a typical request, not a measured result. The bars show the shape of the work, not data."
   - Bars animate from 0 to their width once when scrolled into view (IntersectionObserver), not with reduced motion.

6. **How it works** (#how): h2 "How a request becomes a work order". Four columns (auto-fit, min 240px), each with a 4px ink top rule (the fourth yellow), a big blue Barlow Condensed number, h3 and text:
   1. "Someone describes the problem" — "In plain words, from a screen on the floor or in the shop office. No codes or forms to learn."
   2. "LineReady writes the draft" — "It finds the machine, its repair history, the right manual pages and the lockout procedure that goes with it."
   3. "It checks its own work" — "Every statement must point to a page in your documents. Anything it can't back up goes on a list for a person to check."
   4. "A person signs off" — "Nothing is sent, scheduled or closed until your supervisor approves it."

7. **CMMS band** (white): h2 "Works alongside the CMMS you already have"; p "LineReady doesn't replace your maintenance system. It prepares the work order. Once it's approved, it goes into the system your team already uses. During a pilot we set up that hand-off with you, starting with a simple file export." Diagram of three boxes with "›" between: "Floor request / plain words" (outlined), "LineReady / drafts, checks, waits for sign-off" (yellow fill), "Your CMMS / schedules and tracks" (outlined).

8. **Roles** (#roles): h2 "Each person sees their part of the job"; p "One work order, four people. Pick a role." Accessible tabs (WAI-ARIA tabs pattern: `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, roving tabindex, Left/Right/Home/End keys). Selected tab: ink fill, white text; others outlined. Min height 48px. Panel: white card, h3 + body on the left, check-mark list on the right.
   - Technician — "Describe it once, in plain words" — "No codes, no forms. Say what the machine is doing and get back a work order you can start from." — Ask from a shop terminal or office screen / See which manual page each step came from / Get the lockout procedure attached, not retyped
   - Supervisor — "Review the sources, then sign" — "Every cause and step links to where it came from. Anything unsupported is set aside for you to decide." — Open the cited page next to each claim / Approve or send back with a note / Requesters can never approve their own orders
   - Maintenance manager — "Consistent work orders across shifts" — "Every shift writes the same way, from the same documents, so the next tech isn't starting from scratch." — One format for every line / Repeat faults visible in past work orders / Approved orders go into your existing CMMS
   - QA & safety — "A trail you can follow" — "See who asked, what was drafted, what was flagged and who signed, for every work order." — Lockout procedures cited as written, never rewritten / Sanitation or QA release can be a required field / Records stay on your own hardware
   - Without JavaScript, all four panels show stacked (progressive enhancement).

9. **Plant types**: h2 "Built for plants that run lines". Four cells on a 2px ink top rule, separated by light bottom rules (not cards):
   - Food & beverage — "Fillers, cappers and pasteurizers where a jam stops the whole line and sanitation sets the restart."
   - Packaging — "Many similar machines from different makers, each with its own manual and its own quirks."
   - Metal fabrication — "Presses, brakes and welders where the lockout steps matter as much as the fix."
   - Plastics & molding — "Molds, heaters and robots where the same fault returns between product changeovers."

10. **Won't do**: white card, h2 "What LineReady won't do" left, 2×2 list right, each with a circle-slash icon: "Guess a fault code you didn't give it." / "Write its own lockout steps. It attaches the procedure you already approved." / "Schedule or close work on its own." / "Touch your machines or controls. It only prepares paperwork."

11. **Stays on site** (#private), 2px rule above: h2 "Built to stay in your building"; p "LineReady is designed to run on a computer at your plant, with no outside AI service. Your manuals and records stay on hardware you control." Three rows with blue icons (monitor, document, person-check): "On hardware you own" — "Set up on a computer at your site. We don't sell you hardware." / "A record of every draft" — "Who asked, what it wrote, what it flagged and who approved it. We'll show you the record during a walkthrough." / "Your people stay in charge" — "The person who asks for a work order can't approve it too. You set who signs off."

12. **Pilot** (#pilot, white band): h2 "Start with one line for eight weeks"; p "A pilot on one production line shows you what LineReady gets right before you commit to more. We agree on what success looks like before we start." A segmented timeline bar in three parts (ink 1 share, yellow 2 shares, blue 1 share) with labels: "Weeks 1–2" — "We load the manuals, past work orders and lockout procedures for one line." / "Weeks 3–6" — "Your team uses it on real requests. Your supervisor approves every work order." / "Weeks 7–8" — "We review together what it got right, what it flagged and what it missed." **No price anywhere on the page.**

13. **Contact** (#contact, yellow band): h2 "Bring one line. We'll show you the rest."; p "In a 20-minute walkthrough, we'll turn one of your real maintenance problems into a sample work order." Dark button "Book a walkthrough" → `mailto:salmaanshire@gmail.com?subject=LineReady%20walkthrough`. Below: email link and `tel:+19522125131` link "952-212-5131".

14. **Footer**: "LineReady" (Barlow Condensed) + "Shakopee, Minnesota"; right: "Work orders drafted from your own documents, approved by your own people."

## Requirements

- Semantic HTML: one `h1`, ordered headings, `header`/`nav`/`main`/`section`/`footer`, `lang="en"`.
- Skip link to `#main`. Visible focus ring: 3px `--stamp` outline, 3px offset.
- Text contrast ≥ 4.5:1. Yellow is never used for text on light backgrounds.
- Touch targets ≥ 44px. Works from 320px to 1600px wide: columns stack, nav wraps, no horizontal scroll.
- `<title>`: "LineReady — work orders from your own manuals". Meta description, Open Graph title/description, theme-color `#1C2329`, `favicon.svg` (the logo mark).
- Smooth scrolling for in-page links only when reduced motion is not requested.
- No claims beyond the copy above. No statistics, customer logos, testimonials or prices.
- When done: validate the HTML, check every in-page link resolves to an id, and test the tabs with the keyboard.
