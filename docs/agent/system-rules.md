# System rules for slides and components

Read by the Builder and the Reviewer. They come from the pilot review and later rounds. They apply to every slide and component, on top of `CLAUDE.md` and the guidelines in `src/stories/docs/guidelines/`.

## Hierarchy in rows and tables

Size alone is not hierarchy. A row where one value is just larger text looks unbalanced and does not say what matters most.

- Decide per slide which column answers the question (the row hero). Only one column per row plays that role.
- Give the row hero a container, not a bigger font: a compact metric cell (value plus its target as a small second line, for example "86.4%" over "Target 80%") on `surface/raised`, placed right after the location name. Other cells stay plain text on the row.
- Keep one type scale inside a row: the hero and the other cells use the same or adjacent roles (`chart-value`, `card-title`, `body`). Do not use `slide-title` or KPI roles inside rows.
- Columns align on a grid shared by header and rows: numbers right aligned or aligned on a fixed column start, labels left aligned.
- If the chart in a row is what answers the question (for example "last 12 hours"), it is the hero: give it the widest column and keep the numbers secondary.
- Build this once as reusable pieces (table row layout and metric cell) and use them in every multiple location slide.

## Status economy (one status per element)

A card or a row full of green checks says nothing.

- One status per card or row: on the element that answers the question (the row hero or the card's main value).
- Secondary values show a status only when they need attention (warning or negative), with icon and color. On-target secondary values stay neutral: no green, no check.
- Positive states never repeat inside the same element. A row has at most one positive icon.
- Crew, plan gap and similar supporting facts follow the same rule: neutral unless off target.

## Run status badge

Use `src/components/status/RunStatusBadge.vue` everywhere a run state appears (Shift Dashboard, Up/Down Stream, Run Dashboard, Maintenance Status, Discrete Station, Cycles).

- Pill shape: full radius, soft tinted background, 1 px border in a slightly stronger tint, icon and label in the status content color. Label in sentence case, Inter, `body-strong` role.
- Icons from Material Symbols, Outlined, weight 600, filled, through the Icon component:

| State | Status | Icon |
| --- | --- | --- |
| Running | positive | `play_arrow` |
| Slow running | warning | `resume` |
| Ramp up | neutral | `trending_up` |
| Changeover | neutral | `swap_horiz` |
| Stopped | negative | `stop` |
| Breakdown | negative | `error` |
| Inactive | neutral | `do_not_disturb_on` |
| Active (asset, Cycles and Fast Cycles) | neutral (icon in `status/positive/content` in the plain Cycles badge, user decision) | `play_arrow` |
| Rejected (asset, Fast Cycles rows, `rejected`) | warning | `delete` |
| Inactive (asset, Cycles, `paused`) | neutral | `pause` |
| Rejected (asset, Cycles, `scrap`) | negative | `delete` |
| No product (asset, Fast Cycles rows, `no-product`) | neutral | `block` |
| No product (asset, Cycles, `unassigned`) | warning | `block` |

Asset states describe one asset's cycle. Active is neutral on purpose (not the green Running): the row's timing owns the status. Cycles' Rejected (`scrap`) is negative because the user's wireframe asks for a red X: a scrapped cycle there is the failure to see. Fast Cycles rows keep `rejected` (warning). Cycles shows the badge as `variant="plain"` (icon and label, no pill).

- A badge is secondary feedback. It never replaces the main KPI's primary feedback.

## Chart geometry

Bar charts must look like one system. Different widths and gaps are allowed only with a stated reason in a comment next to the value. The shared rules live in `src/components/data-viz/chartGeometry.ts`.

- Bar width is a fixed share of its slot: bar = 62%, gap = 38%. Never set gaps by hand.
- Gap floor: at least 8 px between bars at any size. If the floor cannot be met, the chart has too many bars for its width: give it more width or fewer bars, do not squeeze.
- Corner radius scales with the bar: `min(10, bar width x 0.15)`, top corners only for vertical bars, end corners only for horizontal bars.
- Horizontal bars: same thickness and gap in every list; thickness comes from the row height, never from the number of rows.
- Same data colors, axis and gridline tokens, target line (dashed `text/secondary`), current hour hatching and value label style in every chart.
- Compact charts (in rows or cards) use the same geometry at a smaller size, with the target line and the in-progress hour.

## Sample content (stakeholder ready)

Stories are shown to stakeholders, so the content must look like a real Redzone customer: a modern, world-class manufacturing product, never a toy.

- Photos: real manufacturing photography from `src/assets/mock/` (plant floor, operators with PPE, lines, equipment). No cartoon art, flat shapes, emoji, clip art or generic stock unrelated to manufacturing. If none fits, add the request to `docs/agent/questions.md` and use the closest real photo meanwhile.
- Documents: realistic plant documents (SOPs, safety procedures, checklists, quality reports) with header (document ID, revision), numbered sections, tables and sign-off lines. See `src/assets/mock/pdf/`.
- Text and data: plausible plant language and numbers (lines, SKUs, shifts, OEE, cases, changeovers, safety milestones). No lorem ipsum, no placeholder or joke text.
- Names: fictional companies, sites and people (for example "Northfield Foods"). Never a real customer. Include realistic formatted numbers and one long name.
- Optimize assets before adding them: JPEG, longest side 1400 px, quality about 72 (`sips -s format jpeg -s formatOptions 72 -Z 1400`), descriptive kebab-case names.

## Craft bar

The slide must look as finished as the approved slides in `docs/agent/approved-slides.md`.

- Grid: content aligns to the sheet padding and to one column grid; gaps come from the spacing scale and repeat consistently.
- Balance: the hero has room; no cramped zone next to a dead zone; nothing touches an edge or another element.
- Charts use the Hourly bar chart language: rounded bar tops, faint axis and gridlines (`data/axis`), few ticks, large direct labels with a surface halo, neutral data color plus status color only below target, labeled target line, current hour hatched. Lines and other charts get the same finish: no default-looking SVG.
- Cards use the existing card style (radius, border, elevation). No borders around zones (BRAND-08).
- Text never truncates product names; long names wrap.
- It reads in under 5 seconds from across the room: squint at the screenshot; the answer must still be the first thing you see.

## Raw values gate

`npm run raw-values:check` (part of `npm run gates`) finds raw style values that should be tokens. Decisions agreed with the user on December 14, 2026.

- **What counts as a raw value.** A hex color, `rgb(`, `rgba(`, `hsl(`, or a number with `px`, `rem` or `em` in a `.vue` or `.css` file under `src/`. A number built in code (`${n}px`) is not scanned.
- **Allowed without a mark.** Only `0`. Every other value, including 1 px and 2 px borders, uses a token or carries a mark.
- **Mark for an intentional exception.** A comment `rz-raw: <reason>` on the same line or the line above, for example `/* rz-raw: chart geometry, fixed 104 px bar */`. The reason is required: a mark without one is itself a violation.
- **Ignored.** Comments, `src/stories/docs/` and `src/stories/foundations/` (the Foundations pages, where values are declared), the token definitions (`src/foundations/`), and story and mock files (`*.stories.ts`, `mock.ts`).
- **Baseline.** The violations that exist today are stored in `docs/agent/raw-values-baseline.json`, keyed by file and the text of the line (not the line number, which moves). The gate fails only for violations that are not in the baseline. The baseline is regenerated on purpose with `node scripts/check-raw-values.mjs --update-baseline`, and it shrinks as violations are fixed.
