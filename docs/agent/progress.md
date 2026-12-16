# Slide builder progress

Older entries (round 1 drafts and the round 2 entries of slides that were later redesigned and approved) are in `docs/agent/archive/progress-archive.md`. Search it for history only: the entries here are the current decisions.

## Status

Round 1 (November 28, overnight) built all 27 slides as drafts. Review found that many copied the Run Throughput layout, added data the slides do not need, used unnecessary sub-headers, gave Other slides a negative state, and had weak craft outside the Run Throughput look. The agent was rewritten. Round 1 entries are kept below as history; every slide except Run Throughput is redesigned from its key question.

## Approved examples

- Run Throughput (`src/slides/run-throughput/`)

Add slides here when the user approves them; they become references for style and judgment.

## Round 2 order (done, November 29 overnight; see Round 2 log)

Pilot review (November 29): the approach works. Hourly OEE had no feedback. Shift Dashboard feedback became the rules in the agent's "Step 4b. System rules from the pilot review": row hierarchy with a metric cell instead of larger text, one status per element, a run status badge, and one chart geometry for every bar chart.

Long run (overnight), every slide except Run Throughput:

1. Foundations and shared pieces first: `chartGeometry.ts` applied to every existing bar chart; status subtle tokens; Run status badge; table row layout and metric cell.
2. Shift Dashboard: apply the pilot feedback.
3. Hourly OEE: keep the pilot design; apply the chart geometry only.
4. Company Update (pilot slide not started).
5. The rest of Single location: Shift Throughput, Hourly Counts, Units/Man Hour, Run Speed, Counts, Pareto, Discrete Location, Discrete Station, Line Balance, Cycles, Run (Fast Cycles), Shift (Fast Cycles), Operations, X-Bar R.
6. Multiple location: Throughput Dashboard, Run Dashboard, Up/Down Stream, Scoreboard, Leaderboard.
7. Other: News, Welcome.
8. Definitions pending: Maintenance Status, SPC Dashboard, Company Inherited Highlight.

Breadth first: every slide redesigned and passing the review gate before extra scenarios.

## Round 2 log (pilot)

### Shift dashboard (pending approval)
- Question: how is each line's shift going, and is it running now? (guide, kept)
- Hero: shift OEE in each row (largest value, with its status icon). Running has the positive icon; a stopped line gets a "Stopped" pill in the negative fill, so "stopped now" never reads like "below target".
- Layout: one row card per location, column headers on the sheet, six rows per page. Options considered: one titled card with a table (round 1, rows squeezed to 72 px), a grid of location cards (values do not line up for comparison). Rows share the page height between 112 and 176 px, so four lines fill the sheet and their bars grow.
- Left out: card title "Shift performance by location", the "Location" column header (the names say it), legend, "11 of 11 on target" text, green check on Running (normal state), per-row hour ticks and side navigation of the current product.
- Stories: Positive (four lines on target, running), Negative (page 1 of 2, two stopped lines, long location name, long shift name, zero downtime).
- Reused: Status value, Mini hourly bars. No longer used here: T4 Table, Chart card, Location table, Chart legend item.
- Changed: Mini hourly bars (current hour at least 8 px; docs allow a column header instead of a text summary).
- Reviews: 1) FAIL, blocking: dead zone under four rows next to cramped 55 px bars. Minor: shift name repeated, page indicator in the header row, target value not shown, wide gap after short names, gray Running, tiny current-hour bar on stopped lines. Fixed: rows grow to fill, bars fill the row, target named once in the OEE header ("OEE, target 80%"), Running in text/primary. Kept: shift name per row (it can differ per location), page indicator at the end of the header row, the tiny current bar (it is real data). 2) FAIL, blocking: location column sized to the longest name left a 400 px gap and squeezed the bars to 430 px; Stopped looked like a running line below target. Fixed: location column narrowed (long names wrap), chart column about 620 px, Stopped as a pill in status/negative/fill with on-fill text and icon, Location header removed, rows up to 184 px. Kept: below-target bars rely on color plus their position under the dashed target line. 3) FAIL, blocking: Running had no status icon (A11Y-10). Fixed: Running uses the positive icon with no fill. Minor fixed: one bar height for every row (120 px up to four rows, 80 px for five or six), current hour at least 8 px. Minor kept: OEE could be larger with four rows (no larger type role fits a row), shift name per row. 4) PASS, no blocking. Minor kept for the user's review: shift name repeated when all lines share it, below-target mini bars marked mostly by color, no legend for the hatched current hour, sparse location column with four short names.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-03, INFO-06 to INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-04 and INFO-05: no single main KPI on a multiple location slide. Stopped uses a status fill, which INFO-05 reserves for the main KPI; logged in questions.md. INFO-10: the row OEE uses the slide title role (Geist Bold 44), no table hero role exists. Not verified: INFO-19 (only Positive and Negative), A11Y-12, A11Y-18, A11Y-19.
- Open questions: see questions.md.

## Round 2 log

### Shared pieces (pending approval)
- Chart geometry: `src/components/data-viz/chartGeometry.ts`. Bar 62% of its slot up to 104 px (the cap keeps Run throughput unchanged), 8 px gap floor, radius `min(10, bar x 0.15)`, shared axis, target line and hatching. Applied to Hourly bar chart (no visible change, bars still 104 px in Hourly OEE and Run throughput), Mini hourly bars (now SVG, 62% bars instead of fixed 4 px gaps), Bar list (end radius 4.8 px, shared hatching, 32 px bars 24 px apart) and Step flow chart (container query units for the 62% width and radius).
- Foundations: `color/status/{positive, warning, negative, neutral}/subtle` and `/subtle-border`, Dark and Light. Contrast of content on subtle: Dark 7.24, 7.62, 5.21, 5.47; Light 4.80, 4.62, 4.59, 5.40. Light warning and negative tints are very light so the content colors keep 4.5:1; the border carries most of the tint. Logged for approval.
- Run status badge (Status), seven states with filled icons; `runState.ts` holds the states.
- Location table (Table) is now the shared row layout; Metric cell (Table) is the row hero.
- Audit: Table column header, Multi-location table row, Run status indicator, Current Leader bar, Mini hourly bar chart, Pareto row set to Pending approval. No audit rows exist for Step flow chart, Metric cell, Run status badge as named, or Chart geometry.

### Company update (pending approval)
- Question: what is the company sharing today? (guide, kept)
- Hero: the attached file, contain fit, with the card finish (radius 24, border, elevation) on the file itself. No card padding or caption.
- Layout: options were the file in a titled card (round 1, frame shrinks the file), full bleed (loses the set's finish and the edge of white files), the file alone with the card finish (chosen).
- Left out: card padding and caption row, location in the header (the update's name is the header context), the "file cannot load" story (not a slide state; the frame still says so in a sentence), spinner (static loading text, A11Y-13).
- Stories: Landscape, Portrait, Multi-page PDF, No content, Loading.
- Reused: Empty state message. Changed: Media frame (no padding or caption, `loading` prop, No content message). Story helper `slideRender` takes an optional header context.
- Reviews: 1) PASS, no blocking. Minor kept: loading looks close to No content (static on purpose, A11Y-13; the icon and sentence differ), "Page 1 of 3" small and costs 48 px of page height, white PDF page edge soft in Light, the header repeats the artwork heading (it is the update's name), empty state heading in Geist (Empty state component, unchanged).
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-16, A11Y-20; INFO-01, INFO-02, INFO-07, INFO-08, INFO-10, INFO-19 (no content and loading built), INFO-20, INFO-21, INFO-24; BRAND-01 to BRAND-08, BRAND-10 to BRAND-12. Not applicable: INFO-03 to INFO-06, INFO-09, INFO-11 to INFO-18, INFO-22, INFO-23, INFO-25. BRAND-09: changed component pending approval. Not verified: A11Y-12, A11Y-17 to A11Y-19.

### Shift dashboard, pilot feedback applied (pending approval)
- Question: how is each line's shift going, and is it running now? (kept)
- Row hero: shift OEE in a Metric cell right after the location (value, "Target 80%", the row's one status icon). Run state as a Run status badge. Downtime plain. Last 12 hours: Mini hourly bars on the shared geometry.
- Shift name: in the OEE header for the common shift ("Shift 2 OEE"); a row on another shift names it under the location.
- Layout: shared Location table (headers on the sheet, row cards, one grid). Rows fill 112 to 184 px; bars 120 px up to four rows, 80 px for five or six.
- Left out: the larger slide-title OEE (pilot), status on downtime, the Stopped fill pill (replaced by the badge).
- Stories: Positive (four lines running on target), Negative (page 1 of 2, Stopped, Breakdown, Changeover, long name, a row on another shift).
- Reused: Location table, Metric cell, Run status badge, Mini hourly bars. Changed: Location table row padding 8 px (six rows with a Metric cell fit the page).
- Reviews: 1) FAIL, blocking: six rows overflowed the sheet. Minor: dead space with four rows, short current-hour bar reads as a nub, shift name as the location header, shift repeated per row. Fixed: row padding 8 px (all rows end at the table edge), shift in the OEE header and only on rows on another shift. 2) PASS. Minor kept: four rows leave space inside 184 px rows (a dead zone below was blocking in the pilot), hero value same size as other cells (the rule asks for a container, not size), "Page 1 of 2" in the hours header, mini bars without labels, Light red OEE value 3.97:1 on the Metric cell over the gradient top (32 px SemiBold is large text, 3:1), row 3 taller with its own shift.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-03, INFO-06 to INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-04, INFO-05: no single main KPI. Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

### Shift throughput (pending approval)
- Question: how many units has this shift made versus plan? (kept)
- Hero: units produced "of" the shift plan, gap to plan in the Status band.
- Layout: hero and one crew tile over the units per hour chart. The question and data are Run throughput's without an ETA, so the same form fits; the hero takes the ETA's width. Options: hero plus two tiles (second would be filler), hero alone with crew in the subtitle (no room for crew status).
- Left out: "Average per hour" tile (round 1), "Current shift" tile (in the hero subtitle), estimated finish.
- Stories: Positive, Negative (behind plan, crew short, long location), No crew target.
- Reused: KPI tile large, Stat tile, Crew size indicator, Chart card, Hourly bar chart, Chart legend item. Changed: Crew size indicator, new `quiet` prop (neutral "Target 6.0" when on or above target).
- Reviews: 1) PASS. Minor kept: No crew target value sits lower than the hero (Stat tile without footer), crew on target is neutral here and positive on Run throughput (question logged), no zero tick (same as Run throughput).
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

### Pareto (pending approval)
- Question: what is costing this line the most? (kept)
- Hero: ranked Bar list of problems by time lost, top 7, full body; card title is the total lost ("3h 29m lost this shift · 1,537 cases").
- Layout: options were list plus support tile (round 1, repeated the first row), vertical Pareto bars (names rotated or cut), horizontal ranked bars full body (chosen; names wrap outside the bars).
- Left out: status colors (no target, INFO-03), type legend with swatches (type written per row), "1 x" occurrence prefix (moved to the detail line), support tile.
- Stories: Default, Many problems (seven of eight shown, "1 more not shown, 5m", long name), One problem. Data without a target: no Positive or Negative.
- Reused: Chart card, Bar list (shared geometry). Created: none.
- Reviews: 1) PASS. Minor fixed: hidden rows now show their time. Minor kept: empty space under short lists (fixed bar thickness rule), total in the 32 px title has no hierarchy over row values, type is grey detail text, thin bars against two-line labels, no zero baseline, "No reason entered" next to "Unallocated".
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-16, A11Y-20; INFO-01, INFO-02, INFO-03, INFO-06 to INFO-16, INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. Not applicable: INFO-04, INFO-05, INFO-17. Not verified: INFO-19, A11Y-12, A11Y-17 to A11Y-19.

### Line balance (pending approval)
- Question: where is work piling up? (kept)
- Hero: the WIP between steps drawn as bars, the largest on a raised value plate; the WIP limit as a dashed "Limit 20" line; above it the largest WIP is a bottleneck (negative with icon). Title: "Most work in process: 46 waiting before Assemble". Steps completed are text under each step ("148 done").
- Layout: options were a hero WIP number (round 1), a table of steps, completed bars with WIP values between them (review round 1: the completed bars dominated), WIP bars with steps as labels (chosen).
- Left out: rotated names, bottleneck hero and tiles (round 1).
- Stories: Default (flowing), Bottleneck, Many steps. Data without a target.
- Changed: Step flow chart rebuilt (WIP bars, limit line, steps as labels; bar width from the step pitch).
- Reviews: 1) FAIL: completed bars dominated. Rebuilt with WIP as bars. 2) FAIL: bottleneck color without a visible limit, dead zone. Added the limit line, dropped the repeated caption. 3) FAIL, blocking: WIP bar width from half the pitch. Fixed after round 3 (62% of the step pitch). Open, not re-reviewed: headroom up to the limit leaves space in Default, the answer is a 32 px title (no hero value), no flow cue between bars and steps, "done" lines not on one baseline when names wrap.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-16, A11Y-20; INFO-01 to INFO-03, INFO-06 to INFO-16, INFO-20 to INFO-25; BRAND-01 to BRAND-12. Not applicable: INFO-04, INFO-05, INFO-17, INFO-18. Not verified: INFO-19, A11Y-12, A11Y-17 to A11Y-19.

### Run (Fast cycles) (pending approval)
- Question: is the current run on cycle time target? (kept)
- Hero: average cycle this run against the target, gap in the Status band. Left: hero over the run card (product title, completed progress). Right: current cycle by asset, full height (shared `_shared/FastCycleAssets.vue`, Bar list with the target line, status only over target, "Not reporting" with no bar).
- Layout: options were the Run throughput grid (six assets do not fit the lower card) and assets only (answer turns small).
- Left out: "Avg. to target", colored dashes and count badge (no legend), empty panels.
- Stories: Positive, Negative (over target, an asset not reporting, long names).
- Changed: Bar list (`noData` rows). Created: shared Fast cycle assets body.
- Reviews: 1) FAIL: dead zone under a short list, not-reporting row drew a sliver bar. Fixed: list centered in its card, no bar for no data. 2) PASS. Minor kept: space below the progress bar in the run card, a short asset name wraps with an orphan word, "–" centered on a two-line label.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-16, INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

### Shift (Fast cycles) (pending approval)
- Question: is the shift on cycle time target? (kept)
- Same form as Run (Fast cycles); a Fact card (shift units in whole numbers, OEE with target, yield with problems) replaces the run card.
- Stories: Positive, Negative (over target, OEE below target, an asset not reporting, long names).
- Reviews: 1) FAIL (shared with Run): same fixes. 2) PASS. Minor kept: Fact card facts stacked left with the right half empty, tight subtitle above the hero value.
- Checklists: as Run (Fast cycles).

### Throughput dashboard (pending approval)
- Question: how many units has each line made versus plan? (kept)
- Row hero: units this shift in a Metric cell with the gap to plan ("230 behind plan") and the row's status. Hourly bars (shared geometry, current hour hatched, target line) in the widest column. Crew plain, status only when short, "no target" when 0.
- Layout: shared row layout; options were location cards (round 1, values do not line up) and one table per metric.
- Left out: KPI tile per location, orange tiles (meaning unknown).
- Stories: Positive (one line without a crew target), Negative (three behind plan, two crews short, long name).
- Reviews: 1) PASS. Minor kept: "Per hour" header does not name the window, no hour labels on the mini bars, crew without the unit.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-03, INFO-06 to INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-04, INFO-05: no single main KPI. Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

### Operations (pending approval)
- Question: what needs attention on this line right now? (kept)
- Hero: "Needs attention", the number of open items, with the most severe in the Status band (breakdown negative, problem or data sheet warning, nothing open positive). Under it, the three most severe and oldest items with their icon, kind and age; the rest summarized by kind ("Also open: 2 data sheets pending").
- Layout: attention on the left; Fact card (units against plan, OEE, product with ETA) and count trend on the right. Options: KPI tiles over the list (round 1), trend as hero (current product).
- Left out: icon tiles without counts, sunrise time (meaning unknown), product image.
- Stories: Positive (one data sheet), Negative (breakdown, problems, data sheets, behind plan), Reliability and Compliance off, No open items.
- Reused: KPI tile large, Fact card, Chart card, Line chart, Empty state message, Status icon. Added the checklist icon (outlined) to Material icon. Changed: Fact card (fixed 16 px gap between facts).
- Reviews: 1) FAIL: weak hero, dead zone (other findings applied table rules to cards; logged). Fixed: KPI tile with the count and band. 2) FAIL: list overflow, facts touching. Fixed: three items max, Fact card gap. 3) FAIL: data sheets hidden behind "more", summary line touching. Fixed after round 3: per-kind summary line with a gap, aligned with the item text. Open, not re-reviewed: breakdown shown in the band and the first row, a single item leaves the list card mostly empty.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-16, INFO-18 to INFO-25 (no open items built); BRAND-01 to BRAND-12. INFO-17 not applicable. Not verified: A11Y-12, A11Y-18, A11Y-19.

### Scoreboard (pending approval)
- Question: which lines are on track this shift? (kept)
- Row hero: shift OEE Metric cell with target and status; start ("6m late", status only when late), changeover (average with target, status only when over), points. Six rows per page with a page indicator.
- Left out (assumption, questions.md): ramp up, power hour, huddles, SKUs; counts sparkline; trophy.
- Stories: Positive (five lines), Negative (page 1 of 2, below target, late starts, slow changeovers, dashes for no value, long name).
- Reviews: 1) PASS. Minor kept: changeover values shift right when an icon shows, "Page 1 of 2" next to the Points header, uneven column spacing, "target 30m" on every row.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-03, INFO-06 to INFO-17, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-04, INFO-05: no single main KPI. Must show partial by design. Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

### Run dashboard (pending approval)
- Question: how far along is each run, and is quality OK? (kept)
- Row hero: percent done in a Metric cell with completed of planned ("15,400 of 22,900 cases"); "Done" with the positive icon when complete. Product with its progress bar in the widest column; OEE and quality plain with a status only below target. No active run: Inactive badge "No active run".
- Left out: quality circle and badge (meaning unclear), product type icon.
- Stories: Positive (one run done), Negative (below target, quality issue, no active run, long names).
- Changed: Metric cell (second line wraps inside the cell).
- Reviews: 1) FAIL: Metric cell second line ran past the cell. Fixed in the Metric cell, column 360 px. 2) PASS. Minor kept: bar repeats the percent, the no-run row's empty cell, orphan words in product names, OEE target not shown.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-03, INFO-06 to INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-04, INFO-05: no single main KPI. Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

### Up/Down stream (pending approval)
- Question: will the lines feeding this area finish on time? (kept)
- Row hero: minutes ahead or behind in a Metric cell with the ETA ("21m behind" over "ETA 11:41 PM"; "No ETA" when stopped); behind is negative, ahead stays neutral. Product with progress; Run status badge. Rows in flow order, upstream first.
- Stories: Positive, Negative (behind, a stopped line, long names). Positive values mean ahead (assumption, questions.md).
- Reviews: 1) FAIL: "No ETA while stopped" ran past the Metric cell. Fixed. 2) PASS. Minor kept: a stopped run's bar is solid (reads as done elsewhere), orphan word in a product name, no flow cue besides row order.
- Checklists: as Run dashboard.

### News (pending approval)
- Question: what happened recently that I should know? (kept)
- Hero: one row card per item, newest first, sharing the page height (four per page); meta line with type, author and time; alerts use the warning icon.
- Left out: "Latest news" card title (round 1), ticker.
- Stories: Few items, Many items (page 1 of 3), Long text, No news.
- Reviews: 1) PASS. Minor kept: one-line rows keep the shared height, small empty state, time at the end of the grey meta line, space under few items.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01, INFO-02, INFO-07, INFO-08, INFO-10, INFO-19 (empty built), INFO-20 to INFO-24; BRAND-01 to BRAND-12. Not applicable: INFO-03 to INFO-06, INFO-09, INFO-11 to INFO-18, INFO-25. Not verified: A11Y-12, A11Y-18, A11Y-19.

### Welcome (pending approval)
- Question: who joined us this week? (kept)
- Hero: Person cards directly on the sheet, filling the height (up to three per page); one hire is a centered card two thirds wide.
- Left out: "Welcome to the team" card title (round 1), older red wordmark.
- Stories: One new hire, Several (one without a photo, a long name), Many (page 1 of 2), No new hires. Content container: no positive or negative state.
- Changed: Person card (fills its height, content centered, 240 px photo).
- Reviews: 1) PASS. Minor kept: portraits do not line up when a name wraps, the single card is sparse, the page label shifts the grid, three per page is low for many hires.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01, INFO-02, INFO-07, INFO-08, INFO-19 (empty built), INFO-20 to INFO-24; BRAND-01 to BRAND-12. INFO-10: the name uses the slide title role. Not applicable: INFO-03 to INFO-06, INFO-09, INFO-11 to INFO-18, INFO-25. Not verified: A11Y-12, A11Y-18, A11Y-19.

### Maintenance status (pending approval, proposal)
- Question: which lines need maintenance attention now? (kept)
- Row hero: a raised cell after the name with the Run status badge (Breakdown with its duration, or Running) and the issue or product below. Four counts spelled out (Preventive due, Work orders, Checklist items, Overdue; assumed meanings and limits), status only at or above the limit.
- Left out: abbreviations without a legend, status bar colors without labels.
- Stories: Positive (all running, under limits), Negative (two active issues, counts over limits, long name).
- Reviews: 1) PASS. Minor kept: long products make rows uneven, rows not sorted by attention (fixed order rule), limits not shown on the slide.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-03, INFO-06 to INFO-18, INFO-20 to INFO-23, INFO-25; BRAND-01 to BRAND-12. INFO-24 partly (assumed meanings). INFO-04, INFO-05: no single main KPI. Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

### X-Bar R (pending approval)
- Question: is this characteristic in control? (kept)
- Hero: points outside the control limits (KPI tile) with "In control" or "Out of control" in the Status band. X-bar and range charts stacked on the left (55 / 45), limits labeled at the right end, outside points flagged. Fact card: Cpk (status only below 1.33), Cp, spec limits.
- Layout: options were tiles over two half-width charts (round 1) and charts only with the status in the title.
- Left out: sigma and x-double-bar, spec lines on the chart (written in the Fact card).
- Stories: Positive (in control), Negative (out of control, Cpk below target, long names).
- Reviews: 1) FAIL: range chart too short, labels overlapping. Fixed: 3 / 2 split, range not zero based. 2) FAIL: column gutters 62 px apart, range still tight. Fixed: both columns on a 55 / 45 split, the KPI tile stretches. 3) PASS. Minor kept: characteristic name only in the chart title, "Center" vs "R-bar" naming, no LCL on the range chart, last point close to the labels, empty space around "0".
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-17, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-18: control charts are not zero based, by design. Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

### Leaderboard (pending approval)
- Question: who is winning this shift, and by how much? (kept)
- Hero: ranked Bar list of points, full body; title names the leader and the margin ("Line 8 leads by 2 points", tie, "No points yet this shift"). Detail line: gap to the leader and the hourly results. Key in the card header: "Points per hour: 4, 2, 1 or 0".
- Left out: red leader bar and trophy (red means negative), status colors (no target), the round 1 key card.
- Stories: Default (clear leader), Tie for first, Start of shift.
- Reviews: 1) FAIL: zero values drew a sliver bar, "No points yet" repeated. Fixed: no bar for zero, repetition removed. 2) PASS. Minor kept: hourly results as a digit string, space under short lists (fixed bar rule), short bars far from their values, sparse start of shift.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-16, A11Y-20; INFO-01, INFO-02, INFO-03, INFO-06 to INFO-16, INFO-18 to INFO-25; BRAND-01 to BRAND-12. Not applicable: INFO-04, INFO-05, INFO-17. Not verified: A11Y-12, A11Y-17 to A11Y-19.

### SPC dashboard (pending approval, proposal)
- Question: is each monitored characteristic in control? (kept)
- Row hero: control status in a Metric cell ("In control" or "7 points out", over "Last 20 subgroups"). Latest value with LCL and UCL (status only when outside); Cpk with a status only below the capability target.
- Left out: one chart per characteristic (unreadable at a quarter size; X-Bar R shows one in full); spec limits and target are not in the data.
- Stories: Positive (all in control), Negative (two out of control, Cpk below target, long name).
- Reviews: 1) PASS. Minor kept: long name wraps to three lines while the middle of the row has room, icon offsets the latest value, "Last 20 subgroups" on every row, Cpk beyond the key question.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-03, INFO-06 to INFO-17, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-04, INFO-05: no single main KPI. Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

### Company inherited highlight (pending approval, proposal)
- Question (proposed): what is the company celebrating or asking of everyone?
- Hero: headline (slide title role) with the message, who shared it and when; the image on the left with the card finish when there is one; text only centered at a readable measure.
- Stories: With image, Text only, Nothing shared. Content container.
- Reviews: 1) PASS. Minor kept: headline same role as the slide title, image padding uneven, text-only card sparse, "with all sites" repeats "All areas".
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-02, INFO-07, INFO-08, INFO-19 (empty built), INFO-20 to INFO-24; BRAND-01 to BRAND-12. INFO-01: proposed question. INFO-10: headline uses the slide title role. Not verified: A11Y-12, A11Y-18, A11Y-19.

## Round 2 summary
- 26 slides redesigned and through the review gate (every slide except Run throughput), one commit each on agent/slides, audit column I set to Pending approval.
- Review rounds that ended at the limit with open findings (fixed after round 3, not re-reviewed): Run speed, Cycles, Line balance, Operations.
- Shared pieces: chart geometry, status subtle tokens, Run status badge, Location table row layout, Metric cell, Fact card, Line chart bands, Progress bar lg, evenGrid.
- Not done: extra scenarios (loading, stale, disconnected, error, slideshow menu) beyond the content slides; grayscale, Arabic, tall script and long language checks.

## Night summary
- 27 of 27 slides have a commit with Positive and Negative stories, checked in Light and Dark at 1920 x 1080.
- New components: Progress bar, Bar list, Line chart, Step flow chart, Mini hourly bars, Location table, Status value, Empty state message, News item, Media frame, Person card; templates T2 List + support and T4 Table. Changed: Hourly bar chart, Material icon.
- Not done anywhere: loading, stale, disconnected, error and slideshow menu states (INFO-19); grayscale, Arabic, tall script and long language checks.
- The audit tab Components has no rows for Step flow chart, Line chart (logged on "Count trend area chart"), Status value (logged on "Trend indicator"), the T2 and T4 templates or the content icons. Only column I was edited, so these are listed here only.

### Run Speed (approved, redesign)
- Question: is the run going at the speed the schedule needs, and will it finish on time?
- Hero: Speed gauge with the value and a pace line under it, plus the Status band (on pace, ahead or behind).
- Layout and why: gauge hero (KPI tile with visual slot), Fact card in list layout, and a race track of the run against the schedule (actual car and ghost pace car) with a time column (time to finish, started, ETA). The race shows distance ahead or behind at a glance.
- Left out: planned rate on the gauge, hero ETA, clock time promise.
- Stories (13): Positive, Negative, Disagree, On pace, Run complete, No downtime, Schedule overrun, Over the gauge max, Stopped, Car at start, Car at finish, Small numbers, Started yesterday.
- Components created: Speed gauge, Race track, Race car. Changed: KPI tile (visual slot, titleHidden, valueRole), Fact card (list layout), Chart card (subtitle, oneLine). New helper formatDayPart.
- Review: several iterations, final verdict PASS.
- Deliberate differences with the product: neutral on-pace state instead of red "0 Behind"; tolerances of +-2% on the gauge and 1 minute on the car are our design choice; ETA clock time is derived at the current pace; INFO-23 exception: one-line product name with ellipsis in the track header.
- Non-blocking review notes: Run complete still shows a live-looking band with the last speed; Small numbers: arc fill and pace notch merge; the finish line position moves with the time column width; the 325K end label clearance is 8 px; scale numbers are the smallest text on the dial.
- Open questions: license of the F1 SVG asset (src/assets/race/race-car-f1-top.svg); pace formula for UI copy.

### Counts (approved, redesign)
- Question: is the line holding its planned rate through the shift, and where did it stop or slow down?
- Hero: the current rate in the chart card header ("7.6/min", caption "5-min average", "Planned 7.5" as the second line) with the status icon. It is the only primary status on the slide.
- Layout and why: one chart card with a single trend line (per minute, full shift), an area tint, a dashed planned-rate reference that steps per run, and stops and slowdowns as bands with icon and duration. Chosen because the question is about one trend against one rate; a side list of stops would repeat the bands and take width from the time axis.
- Left out: a side list of stops and slowdowns, a legend, a second series, a unit name on the axis or the value (the unit is named once, in the card title).
- Stories: Positive and Negative (mock data countsPositive and countsNegative).
- Components reused: Chart card, Line chart, Status value. Changed (additive, opt-in): Chart card (`large`), Line chart (`emphasis` and `from`/`to`/`startLabel` on reference lines, `fadeArea`, `lineWidth`, `tickStep`, bands).
- Review rounds: round 1 RETURN, round 2 PASS. Then user refinements: 3.2 to 3.4 (unit named once in the card title; large card title; line width 4; current rate as the 5-minute average).
- Stop rule (any run of 1 minute or more at 0 is a stop; label only from 3 minutes or an open stop) and the 80 percent slowdown rule (5 minutes or more below planned rate) are our own, logged in questions.md.
- Open questions: stop and slowdown rules above (product confirmation); unit conversion failure in the product draws the unconverted planned rate, not detectable from the TV payload (logged in the Counts plan header).

### Cycles (approved, redesign)
- Question: is each asset's cycle within its target time, and which ones are past the grace period? (Proposal for the guide, not edited: the guide still has the earlier key question.)
- Hero: the chart column. One bar per asset against one dashed target line and two tinted zones (amber grace, red past grace). The Target column is the precise reading.
- Layout and why: one Data table with Asset, chart and Target columns. Same question shape as the earlier table (one comparable answer per row against one shared threshold), now with one series per row.
- Left out: Active and Total time columns, the active bar, lot code, "Active avg.", TMIN and OEE target values, a grace boundary line, zone labels, the grace value outside the legend. Inactive is a neutral hatched bar with "Xm inactive" (round 9).
- Stories (3): Positive, Negative, No grace (mock data cyclesPositive, cyclesNegative, cyclesNoGrace). The NoTarget story was removed in round 9; its code path stays but is not exposed.
- Components created: Data table (DataTable), Cycle bars (CycleBars), Cycle target guides (CycleTargetGuides), cycle timing helper (cycleTiming.ts). Changed: Run status badge (plain, compact), Chart legend item (overrun and inactive types), Progress bar (target, overrun segment, xl size), Status icon use in the target cell, Material icon (block, delete, pause), Footer brand bar (pattern clip box), chart geometry (cycle scale, soft band tints, hatch with any color), Changelog.
- Same commit, not Cycles: Step flow chart and stepFlow.ts (imported by the DataViz story file, which holds the Cycle bar stories).
- Review: Reviewer PASS at round 4 (the wireframe B3 build). Rounds 5 to 9 (user review rounds and the round 8 business change: target T and grace G, zones, one Target column) were checked visually by the coordinator only, not by the Reviewer.
- Rule IDs failed: none recorded in the sources Ops read (the Reviewer round 4 verdict is PASS).
- Open questions: rounding of T to whole minutes against the platform's seconds; grace source (product grace wins over location) to confirm with the business; more than 6 assets (handoff); a finished cycle on an idle asset shows a frozen bar with "Finished" (handoff, not built); Rejected uses the delete icon in red here and in warning on the Fast Cycles slides (same icon, two colors, user question 5).
- Addendum, rounds 8 to 10: round 8 (business change) set one target T and one grace G per run section, one bar per asset, one Target column. Round 9 made Inactive a neutral hatched bar and dropped the NoTarget story. Round 10 (user option A) makes an Inactive bar take the phase color of its elapsed time (hatch says "not cooking", color says the timing), and Inactive past T reads "Xm overrun" with the warning or negative icon; the Inactive badge stays gray. Round 10 also exports FlowStep from StepFlowChart.vue (fixes the vue-tsc break of line-balance/types.ts). Visual checks for rounds 5 to 10 by the coordinator only.

### Discrete location (approved, redesign)
- Question: how many units has this line finished this shift, and is its OEE on target? (Proposed wording for the guide, not edited. The plan header in `DiscreteLocation.vue` explains why "on pace" can only mean OEE for a step location.)
- Hero: "Finished this shift" KPI tile (value and unit) with the Status band, the slide's one primary feedback. The band states the verdict in words: "On pace" or "Behind pace".
- Layout and why: top row with the hero at 1/2, an OEE stat tile at 1/4 (value, footer "Above target 80%" or "Below target 80%") and a stacked fact card at 1/4 (cycle time with its unit, quality). Below, one hourly bar chart with a target step. Chosen because the question asks for one count and one OEE verdict; the stacked fact card keeps the two secondary facts out of the hero.
- Left out: planned units, an hourly target line for the step location, a quality pie, a second unit name.
- Stories (2): on pace (`discreteLocationOnPace`) and below target (`discreteLocationBelowTarget`).
- Components reused: KPI tile, Stat tile, Fact card, Chart card, Hourly bar chart. Changed (additive, opt-in): Stat tile (footer), Fact card (`detailBelow`, stacked layout), KPI tile, Chart card (`baseline`, `large`), Hourly bar chart. New helper: `formatStepTime` in `src/utils/format.ts`.
- Review: visual checks by the coordinator only, no Reviewer round. Rule IDs failed: none recorded.
- Shared commit: `68122eb` (shared components for the Discrete and Hourly redesigns). Discrete station is not in this commit and not published.

### Hourly counts (approved, redesign)
- Question: which hours met the count target? (Guide, kept.)
- Hero: the hourly bar chart, full body, in one chart card. Each finished bar sits above or below its own hour's target step, so the viewer reads bar by bar. The card title is the measure only, with the verdict on the right ("Cases per hour: 5 of 7 hours on target" in the header, finished hours only).
- Layout and why: one chart card with one hourly bar chart. Chosen because the question is about each hour against its own target, one series, one shape of data.
- Chart title: metric only, 44 px (slide title role, Chart card `large`), verdict on the right on the same baseline (Chart card `baseline`), neutral.
- Stories (2): positive (`hourlyCountsPositive`) and negative (`hourlyCountsNegative`).
- Components reused: Chart card, Hourly bar chart. Changed (additive): Chart card (`baseline`, `large`), Hourly bar chart. No new component.
- Review: visual checks by the coordinator only, no Reviewer round. Rule IDs failed: none recorded.

### Hourly OEE (approved, redesign)
- Question: which hours met the OEE target? (Guide, kept.)
- Hero: the hourly OEE bar chart in one chart card, each bar against its own hour's OEE target. Round 5 (user feedback): the title is the measure only ("OEE per hour", 44 px, Chart card `large`); the verdict ("5 of 6 hours on target") sits on the right on the same baseline as a quiet neutral line. It stays neutral when hours miss target: the below-target bars and icons carry the exception, so the verdict does not repeat the color.
- Layout and why: same as Hourly counts, one hourly chart in a chart card. Chosen for the same reason (one series, per-hour targets).
- Stories (2): positive (`hourlyOeePositive`) and negative (`hourlyOeeNegative`).
- Components reused: Chart card, Hourly bar chart. Changed (additive): Chart card (`baseline`, `large`), Hourly bar chart. No new component.
- Review: visual checks by the coordinator only, no Reviewer round. Rule IDs failed: none recorded.

### Units per man hour (approved, redesign)
- Question: was labor productivity on target each hour? (Guide: "Is labor productivity on target each hour?", kept.) In the data, labor productivity is units per scheduled man hour against the hour's own target rate, so the viewer reads which hours the crew made enough per person.
- Hero: the hourly bar chart, full body, in one chart card. Each finished bar sits above or below its own hour's target step; the card title is the one-line answer.
- Layout and why: same hourly chart card as the other hourly slides, so the three read as one set.
- Stories (2): positive (`unitsManHourPositive`) and negative (`unitsManHourNegative`).
- Components reused: Chart card, Hourly bar chart. Changed (additive): Chart card, Hourly bar chart. No new component.
- Review: visual checks by the coordinator only, no Reviewer round. Rule IDs failed: none recorded.
- Shared components for all four: commit `68122eb`. The Hourly bar chart changes (per-hour targets, stepped reference line, metric-only chart title) are in that commit.

### Discrete station (approved, redesign)
- Question: is the current step on time, and are this station's steps on target this shift? (Proposed wording for the guide, not edited. The plan header in `DiscreteStation.vue` gives the two readings of "pace" the data supports.)
- Hero: the timer for the current step, value and unit together ("2:44 min" under an hour, "1:42 h" from an hour), in a KPI tile. The unit names the first field, so the format is never ambiguous.
- Layout and why: the hero for the step in progress, an Average step time stat tile with an "Under target" or "Over target" footer, one fact card with Steps completed and Quality, a Top problems compact ranked list, and the hourly bar chart. Chosen because the question has two parts (this step now, and this shift overall), so the hero answers the first and the stat tile and chart answer the second.
- Top problems: compact ranked list with neutral pills. Each row has a marker before the count (circle for unplanned, asterisk for planned), colored by problem type (Avl, Perf, Qual, Unalloc; existing tokens), and a legend at the top of the card lists only the types the rows use.
- Quality: a placeholder in the product today. The fact card shows "-" with "Not tracked" until the product sends it.
- Stories (3): on time (`discreteStationOnTime`), over step time (`discreteStationOverStepTime`), many problems (`discreteStationManyProblems`).
- Components reused: KPI tile, Stat tile, Fact card, Chart card, Hourly bar chart, Bar list. Changed (additive, opt-in): Bar list (`variant="behind"`, row marker, row `prefix` and `ariaLabel`). New: Problem marker (`ProblemMarker.vue`). Changed shared: contrast table (Top problems label and count on the raised surface).
- Review: visual checks by the coordinator only, no Reviewer round. Rule IDs failed: none recorded.
- Open questions: category color tokens for the problem types; per-type shapes for accessibility (color alone is not enough); whether the data carries the problem type and whether a problem is planned (the marker depends on it).
- Not committed (depends on unapproved work): DataViz stories and docs entries for the bar list variant and problem marker (they import the step-flow chart), and Card stories (import the untracked attention card). The station's story coverage is in its own stories file only.
- Commits: `ac51447` (shared components for Discrete station), then the slide's own commit.


## Decisions carried over from the archive
- Discrete location: the OEE change (for example +13.2%) is left out because its baseline is unknown.
- Hourly counts and Units per man hour: the shift total and gap hero is left out because Shift throughput answers it.
- Cycles: the product image is left out.
- Discrete station: rework is left out (no value per station) and so is a Run status badge (the state is the band; question logged).

### Run (Fast Cycles) (approved 2026-12-15, redesign, round 5.7)
- Question: is each asset keeping its cycles within target on this run? (Proposal for the guide, not edited.)
- Hero: "This run" per asset: the N of M within target card and the last 12 finished cycles as color squares, next to the live cycle bar.
- Layout and why: one shared run card on top (product, progress, average cycle against target), then one Data table in three parts: Asset (with its state icon), Current cycle (sunken section, bars on one scale), This run (result card and history squares), with a divider before part 3. Same question shape as Cycles (one comparable answer per asset against one target), with a history added per row.
- Left out: run id and reference, active average, "Avg. to target", hatch on Inactive bars (the icon carries the state), a mark inside the history squares, Rejected and No product in the N of M count and in the history (user decision).
- Stories (2): Positive, Negative (mock runFastCyclesPositive, runFastCyclesNegative).
- Components created: CycleRunCard, CycleHistoryCells, cycle timing helper moved to slides/_shared/cycleTiming.ts (the Cycles slide uses it too). Changed: CycleBars (fill tokens, elapsed, format, gutter, halo), CycleTargetGuides (contained, gutter, axis), ChartLegendItem (icon, skipped, past-grace types), RunStatusBadge (variant icon), DataTable (divider, sunken, flush columns), MetricCell (tint, soft, reserveIcon), MaterialIcon (schedule), tokens (negative fill and on-fill, data neutral in Light, surface sunken, gradient surface subtle).
- Review: the review folders hold a screenshot check (round 1 report.json, ok true, no problems) and a Gemini report; no Reviewer VERDICT line was found in the files Ops read. Verdicts to be added by the coordinator. Visual checks in Light and Dark by the coordinator and the user.
- Rule IDs failed: none recorded in the sources Ops read.
- Open: CycleRunCard and CycleHistoryCells have no Storybook story yet (CLAUDE.md asks for one per new component); the Changelog and the Docs entries exist. Payload gaps from round 4 still open: T and grace should come from the server per run, data is read once per appearance, up to 6 asset rows, the run count unit.
- Same commit: Cycles (see its entry), with the shared components. Not in the commit: MiniHourlyBars changes (the earlier history bars, not used by either slide), AttentionCountCard, the Card and DataViz stories for other slides.

### Cycles (approved, update to the shared cycle design, 2026-12-15)
- Question and hero unchanged (round 11 plan, questions.md): each asset's cycle against its target and the grace period; the chart column is the hero.
- Layout change: a shared Cycle run card on top ("Avg. cycle 56 • Target 60 m", whole minutes and one muted "m"), Target column moved into the card, asset state as one 32 px icon before the name (Active, Inactive, Rejected, No product), chart header "Current cycle", legend "Within target" and "Past grace period". Inactive bars are solid (color = timing), no hatch. No product is the flat gray line.
- Left out: Target header in the table, Inactive legend entry, history squares (no history in Cycles).
- Stories (3): Positive, Negative, No grace (unchanged).
- Components changed or reused: Cycle run card (new, shared with Run (Fast Cycles)), Cycle bars, Cycle target guides, Run status badge (icon variant; plain and compact removed; scrap and unassigned removed), Chart legend item (inactive type removed).
- Review: round 11 visual checks by the coordinator. The Changelog shows the gray flat line for No product and the "left" wording for an Inactive cycle within target (the recommended options of questions 1 and 2). Verdicts to be added by the coordinator.
- Open: confirm with the user the answers to questions 1 to 3 in questions.md (minutes or hours past 60, No product flat line, Inactive wording). Only the flat line and the wording are visible in the commit.

### Run (Fast Cycles) and Shift (Fast Cycles) (published, 2026-12-16)
- Question and hero: Run: are the assets keeping their cycles within target in this run; Shift: is each asset keeping its cycles within target this shift. The asset's OEE (OAE per company setting) against its target is the per-asset metric (Chief feedback, business decision 2026-12-16). Shift's top row is three equal cards: Shift units (with start), OEE (with target) and Problems by type.
- Layout: the per-asset "On target / Completed" column is replaced by OEE per asset (Asset, OEE 220 px, Last 12 cycles 520 px, Current cycle 460 px). Current cycle is one short text (time left or overrun), not bars with a second time; the bars stay as Run's secondary option ("Alternative with bars", local only). Times read "48s", "2m 12s", "1h 05m" (formatCycleTime).
- Target once: Run shows "Target OEE 60%" in the run card after the cycle target (metricTarget). Shift writes the top OEE card target once for every asset (tentative: several products may give different targets; see questions.md).
- Left out: the shift total On target / Completed card, the 80 / 50 / 5 provisional rules, the withinCount and finishedCount fields, the Attention count card, the Problem marker and bar list "behind" variant (Pareto and other slides, not part of this change).
- Stories published: Run (Positive, Negative) and Shift (Positive, Negative, Many assets (6, compact)). The Run "Alternative with bars" stories stay in RunFastCycles.local.stories.ts, excluded from the publish build by the `!(*.local)` glob in .storybook/main.ts.
- Components reused: Cycle run card (metricTarget, strip, progress optional), Metric cell (size compact), Data table (group rows, groupMin), Cycle history cells (fill), Fact card (compact), Cycle bars and Cycle target guides (Run alternative only). Created: Current cycle text (CurrentCycleText.vue), with Changelog entries. Removed: AssetCycleRows, assetCycles.ts, FastCycleAssets.vue, fastCycles.ts (no remaining imports).
- Review: Gemini calls 2 for Run (round 1 and round 2) and 1 for Shift (round 1), each with verdict RETURN (QUESTION: AT RISK). Accepted and rejected findings are not recorded (no Reviewer report on file). Both Run calls and the Shift call reviewed the designs before the OEE-per-asset change; the final OEE version has no Gemini call on file. Reviewer reports for these rounds are not on file, so the Reviewer verdicts are not recorded here.
- Checks: npm run gates passed in a clean worktree from origin/main (typecheck, token contrast, raw values, Storybook build). Publish-mode build (STORYBOOK_PUBLISH=1) lists run-fast-cycles and shift-fast-cycles stories and no alternative stories.
- Open: the Shift target when several products run (shift target as a weighted average, or the server sends a target per asset); the Pareto plan stays in questions.md and is not part of this change; the audit sheet still needs the user's decision (not edited here).

### Run (Fast Cycles) and Shift (Fast Cycles) polish (published, 2026-12-16)

- Question: unchanged (Run: is each asset keeping its cycles within target this run; Shift: is each asset keeping its cycles within target this shift). Hero: the OEE per asset, two states plus a dash.
- Layout chosen and why: OEE per asset is judged at or above target = success (check) and below target = red (octagon), the server's rule and the Cycles and Run rule; the dash has no icon only when there is no finished cycle. Run: the OEE target moves into the OEE column header ("OEE" plus muted "Target 60%") so the comparison sits next to the values; the run card is back to one line. Shift: top row ordered OEE (primary), Shift units (secondary), Problems (tertiary), three equal cards; the hierarchy comes from the order only.
- Column widths: OEE 288 px and Last 12 cycles 470 px in both slides, so the header labels do not touch. The OEE badge is a fixed width (176 px, MetricCell `fixed`) so a short value does not leave a wide empty badge.
- Shift stories: Positive, Negative and Many assets show only assets of a product. A machine with no product goes to a final neutral "No product" section, shown in the case story "Assets without a product".
- Positive and Negative share one badge size and row height (5 rows, 2 strips); compact applies only above 7 rows plus strips.
- What was left out: the Pareto work (BarCell, ProblemMarker, its stories and questions) and AttentionCountCard, which are separate changes and are not in this commit. The Run stories keep RunFastCycles.local.stories.ts as it is on main (excluded from the publish build by the local glob).
- Stories: Run Positive, Run Negative, Shift Positive, Shift Negative, Shift Many assets (compact), Shift Assets without a product, Fact card detail below, Cycle run card.
- Components reused: Cycle run card, Metric cell (new `fixed` option), Data table (group rows), Cycle history cells, Fact card (equal top row). Created: none in this round.
- Review: no Reviewer or Gemini call for this polish round is on file; the change follows the user's feedback on the published slides (rounds 5.10 for Run and 4.4 for Shift in the slide files).
- Checks: npm run gates on a clean worktree from origin/main with exactly the committed set; publish-mode Storybook index keeps the Run and Shift stories.
- Open: the OEE target for Shift is still the shift target shown in the top card (provisional); many green checks on a shift with many assets on target are not softened and may need a user review.

### Pareto and the container header rule (published, 2026-12-16)
- Question and hero: what cost this line the most output this shift. The hero is the Output lost bar (neutral Bar cell) on one ranked table in a Chart card; the total sits in the card header.
- Layout chosen and why: one table without a header row, Problem (marker by type, count, name and the tablet's short type word) and Output lost with number, unit and time in fixed columns at the right edge, so the figures line up row to row. The problems not shown fold into a muted last row without a bar. The legend sits under the card (Color and Shape groups). Bars are neutral gray: round 1 returned the slide because a blue bar read as the Quality category.
- What was left out: a Time lost column, a money impact column, a Shift or Run toggle (the TV always shows the current shift), machine sections, units lost as its own number.
- Stories: Default, Many problems, No problems. Alternatives are not published.
- Components reused: Chart card, Data table (new `header` prop), Chart legend item (new types `category` and `marker`), Problem marker, Empty state, Material icon (`check_circle`). Created: Bar cell.
- Container header rule (user decision, 36 px): new size `font/size/md-plus` (36 px) used only by the chart title role; Chart card drops `large` and `baseline` (title and actions slot always share a baseline); the actions slot holds one line of summary at most; legends sit under the card. Applied to Counts, Hourly counts, Hourly OEE, Units per man hour, Line balance, Shift throughput, Run throughput, Discrete station and Leaderboard (the points key only).
- Review: round 1 RETURN (1 blocker: bar color equal to the Quality swatch; Gemini QUESTION AT RISK, same root cause as the blocker), round 2 PASS (blocker resolved, Gemini not run for budget). Rule IDs failed: not listed in the reports.
- Left out of the commit: Operations, X-Bar R, Attention count card, Location table, Mini hourly bars, Data display, agent definitions, the slide design guide and redzone-tv-context.md (separate changes). Shift throughput keeps its 430 px support column; only its legend move and the bottom padding came from the header rule.
- Checks: npm run gates in a clean worktree from origin/main.
- Open: Leaderboard is not published and only got its key edit; bar column width varies between Pareto stories; a long line name truncates in the shell header; Light red against amber under color blindness is covered by the type word after each name.
