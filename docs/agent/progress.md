# Slide builder progress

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

### Hourly OEE (pending approval)
- Question: which hours met the OEE target? (guide, kept)
- Hero: the hourly OEE bar chart, full body. Its title is the answer count ("5 of 6 hours on target").
- Layout: chart alone in one card. Options considered: hero number over the chart (round 1, splits attention), chart plus a per-hour side list (repeats the bar labels). The question is a pattern over time, so the chart gets all the room. Future hours of the shift stay as empty slots, like the current product, so the remaining shift is visible.
- Left out: shift OEE hero and its Status band, Hours on target and Current hour tiles, chart title "OEE per hour" (repeats the header), shift name and times (the hour ticks show the span), side navigation of the current product.
- Own body: Hourly OEE no longer uses `_shared/HourlyMetric.vue`, so Hourly counts and Units/man hour are untouched until they are redesigned.
- Stories: Positive (an hour above 100%, partial current hour), Negative (long location name).
- Reused: Chart card, Hourly bar chart, Chart legend item. Created: none.
- Changed: Hourly bar chart. New optional `gridValues` prop (OEE gridlines at 50% and 100%, axis ends at 100% or the tallest bar). A surface plate behind any value label the target line crosses. Run throughput renders the same except the plate behind 402 and 408.
- Reviews: 1) FAIL, blocking: the target line showed through value labels; minor: empty 9 PM slot, summary size. Fixed the blocking item with the label plate. 2) PASS, no blocking. Minor findings kept as is: the future 9 PM slot (shift span, as in the current product), 101.2% (guide handoff scenario), no status icon on the summary (the bars carry status; one primary feedback only on a main KPI, and this slide has none).
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-16, A11Y-20; INFO-01 to INFO-03, INFO-05 to INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-04 not applicable (no main KPI). INFO-16 partly: labels near the target sit on a plate that hides the line instead of moving off it. Not verified: INFO-19 (only Positive and Negative), A11Y-12, A11Y-17 to A11Y-19.
- Open questions: shift OEE left out, see questions.md.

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

### Hourly OEE (pending approval)
- Pilot design kept. Chart geometry comes through the Hourly bar chart; no visible change (bars 104 px). Body moved into the shared `_shared/HourlyTargetChart.vue`, now also used by Hourly counts and Units/man hour; render unchanged.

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

### Hourly counts (pending approval)
- Question: which hours met the count target? (kept)
- Hero: the hourly bar chart, full body, same form as Hourly OEE (guide: same template). Title is the answer and names the unit: "Bottles per hour: 5 of 7 hours on target".
- Left out: shift total and gap hero (round 1, Shift throughput answers it), hours on target and current hour tiles, shift name and times.
- Stories: Positive (partial current hour), Negative (long location).
- Reused: shared `_shared/HourlyTargetChart.vue` (new, extracted from Hourly OEE), Chart card, Hourly bar chart, Chart legend item. Removed: round 1 `_shared/HourlyMetric.vue`.
- Reviews: 1) PASS. Minor fixed: uneven gridlines (500, 1,500); the shared body now passes about three even steps. 
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-16, A11Y-20; INFO-01 to INFO-03, INFO-05 to INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-04 not applicable. Not verified: INFO-19, A11Y-12, A11Y-17 to A11Y-19.

### Units/man hour (pending approval)
- Question: is labor productivity on target each hour? (kept)
- Hero: the hourly chart, full body; title "Cases per man hour: 5 of 6 hours on target". Rate values, whole-number ticks.
- Left out: shift average hero (round 1), tiles, shift name.
- Stories: Positive, Negative (long location). The current hour carries the rate so far, so it compares with the target.
- Reviews: 1) PASS. Minor fixed: uneven ticks, misleading partial-hour rate in the mock. Minor kept: the title lead "Cases per man hour" is close to the slide title (it adds the unit).
- Checklists: as Hourly counts.

### Pareto (pending approval)
- Question: what is costing this line the most? (kept)
- Hero: ranked Bar list of problems by time lost, top 7, full body; card title is the total lost ("3h 29m lost this shift · 1,537 cases").
- Layout: options were list plus support tile (round 1, repeated the first row), vertical Pareto bars (names rotated or cut), horizontal ranked bars full body (chosen; names wrap outside the bars).
- Left out: status colors (no target, INFO-03), type legend with swatches (type written per row), "1 x" occurrence prefix (moved to the detail line), support tile.
- Stories: Default, Many problems (seven of eight shown, "1 more not shown, 5m", long name), One problem. Data without a target: no Positive or Negative.
- Reused: Chart card, Bar list (shared geometry). Created: none.
- Reviews: 1) PASS. Minor fixed: hidden rows now show their time. Minor kept: empty space under short lists (fixed bar thickness rule), total in the 32 px title has no hierarchy over row values, type is grey detail text, thin bars against two-line labels, no zero baseline, "No reason entered" next to "Unallocated".
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-16, A11Y-20; INFO-01, INFO-02, INFO-03, INFO-06 to INFO-16, INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. Not applicable: INFO-04, INFO-05, INFO-17. Not verified: INFO-19, A11Y-12, A11Y-17 to A11Y-19.

### Counts (pending approval)
- Question: is the line producing at a steady rate? (kept)
- Hero: the count rate line over the shift against the target, full body, with stops (red bands, octagon, duration) and slowdowns (amber bands, triangle, duration) marked. Title: "Cases per hour: 3 stops (2h 10m), 4 slowdowns". A line stopped now shows the Stopped badge.
- Layout: options were a current rate hero over the chart (round 1; one number cannot say "steady"), chart plus a list of stops (repeats the bands), chart alone with marked periods (chosen).
- Left out: current rate number (guide idea; the line ends at now), units this shift, stop tiles, area fill.
- Stories: Positive (steady, one slowdown), Negative (unsteady, stopped now, long name).
- Changed: Line chart, new `bands` prop; axis and target line from Chart geometry. Slowdown = below 80% of target (assumption, questions.md).
- Reviews: 1) FAIL, blocking: a stop label overlapped the next icon. Minor: slowdowns without duration, weak amber tint, a stop in the Positive data. Fixed: label widths measured (20 px per character) with a 24 px gap, durations on every band, amber at 22%, steady Positive. 2) PASS. Minor kept: Positive line sits high on a zero-based axis, narrow slowdown labels shift right of their band, the ongoing stop is not hatched, icon widths differ (octagon and triangle glyphs), thin line in Light, no "target changes" story.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-16, A11Y-20; INFO-01 to INFO-03, INFO-05 to INFO-16, INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-04 not applicable, INFO-17 partly (the ongoing stop is not marked as in progress). Not verified: INFO-19, A11Y-12, A11Y-17 to A11Y-19.

### Run speed (pending approval)
- Question: is the run ahead or behind, and when will it finish? (kept)
- Hero: units ahead or behind pace with the Status band; Estimated finish tile next to it (warning only when late; early stays neutral).
- Layout: hero and ETA tile over a progress card with two large bars read the same way (fill against marker): completed against the pace count, and speed against the pace speed (scale fixed at 125% of pace). Product is the card title. Options: three tiles in a row (round 1, speed became filler), one full progress view (answers turn into small labels).
- Left out: run start, run average, unplanned downtime, planned and "on schedule" rates, race cars and flag, Running badge (shown only when stopped, on the speed row).
- Stories: Positive, Negative (behind, late, below pace, long names), ETA not available (stopped).
- Reused: KPI tile large, Stat tile, Chart card, Progress bar, Run status badge, Status icon. Changed: Progress bar (`lg` 48 px size, value slot, shared hatching), Chart card (title wraps).
- Reviews: 1) FAIL: ETA footer cut, speed too small, dead space in the bottom card, two statuses for one stop. Fixed: second bar for speed, hero title "Cases ahead of pace", shorter footer. 2) FAIL: stop shown twice (ETA footer and badge), unbalanced card padding. Fixed: badge on the speed row only, planned finish in the footer when stopped, speed pace label in the caption. 3) FAIL, blocking: Chart card title did not wrap (long products clipped). Fixed after round 3 (Chart card title wraps). Open, not re-reviewed: pace labels differ between the two bars (under the marker vs in the caption, for room), planned finish moves to the footer when stopped, the Completed row shifts about 3 px when the badge shows, speed fill stays neutral below pace (status on the value only), band repeats the hero title.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-16, A11Y-20; INFO-01 to INFO-16, INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-17 not applicable. Not verified: INFO-19, A11Y-12, A11Y-17 to A11Y-19.

### Discrete location (pending approval)
- Question: how many units are finished, and is the line on pace? (kept)
- Hero: units finished "of" the plan, pace in the Status band.
- Layout: hero and one Fact card (OEE with target, cycle time with units per hour, quality with reworked) over the units per hour chart. Options: hero plus three Stat tiles (round 1; hero 500 px wide, facts compete), facts as a strip under the hero (context lines lost).
- Left out: OEE change (+13.2%, baseline unknown), quality pie, separate tiles.
- Stories: Positive, Negative (behind, OEE below target, long name).
- Reused: KPI tile large, Chart card, Hourly bar chart (even gridlines), Chart legend item. Created: Fact card (Card), with story and Docs.
- Reviews: 1) PASS. Minor kept: Fact card values (44 px) smaller than Stat tile values (104 px), OEE above target not stated (status economy), quality has no target so no status, "Shift 2" under "this shift", "On target" legend item when no bar is on target, tight rows in the Fact card.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-08, BRAND-10 to BRAND-12. BRAND-09: new component pending approval. Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

### Discrete station (pending approval)
- Question: is this station keeping pace? (kept)
- Hero: the timer with the station state in the Status band (Working positive, Idle warning, Over step time negative); guide idea, lead with the state.
- Layout: hero and Fact card (steps completed, average step time against target, quality yield) on top; steps per hour chart and top problems (Bar list) below.
- Left out: quality circle, Run status badge (the state is the band; a badge would repeat it, question logged), rework (no station value).
- Stories: Positive (working), Negative (over step time, slow average, long names), Idle.
- Reused: KPI tile large, Fact card, Chart card, Hourly bar chart, Bar list. Changed: Fact card (context baseline aligned with the value).
- Reviews: 1) PASS. Minor fixed: context lines top aligned, hero label repeated the band. Minor kept: "Working" is the state not the pace, Fact card weaker than Stat tiles, no chart legend, every bar flagged in Negative, problem bars use the data blue, space under three problems.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-18, INFO-20 to INFO-25; BRAND-01 to BRAND-12. Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

### Line balance (pending approval)
- Question: where is work piling up? (kept)
- Hero: the WIP between steps drawn as bars, the largest on a raised value plate; the WIP limit as a dashed "Limit 20" line; above it the largest WIP is a bottleneck (negative with icon). Title: "Most work in process: 46 waiting before Assemble". Steps completed are text under each step ("148 done").
- Layout: options were a hero WIP number (round 1), a table of steps, completed bars with WIP values between them (review round 1: the completed bars dominated), WIP bars with steps as labels (chosen).
- Left out: rotated names, bottleneck hero and tiles (round 1).
- Stories: Default (flowing), Bottleneck, Many steps. Data without a target.
- Changed: Step flow chart rebuilt (WIP bars, limit line, steps as labels; bar width from the step pitch).
- Reviews: 1) FAIL: completed bars dominated. Rebuilt with WIP as bars. 2) FAIL: bottleneck color without a visible limit, dead zone. Added the limit line, dropped the repeated caption. 3) FAIL, blocking: WIP bar width from half the pitch. Fixed after round 3 (62% of the step pitch). Open, not re-reviewed: headroom up to the limit leaves space in Default, the answer is a 32 px title (no hero value), no flow cue between bars and steps, "done" lines not on one baseline when names wrap.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-16, A11Y-20; INFO-01 to INFO-03, INFO-06 to INFO-16, INFO-20 to INFO-25; BRAND-01 to BRAND-12. Not applicable: INFO-04, INFO-05, INFO-17, INFO-18. Not verified: INFO-19, A11Y-12, A11Y-17 to A11Y-19.

### Cycles (pending approval)
- Question: is each asset's cycle on time? (kept)
- Row hero: time left or overrun in a Metric cell ("14m left" over "of 45m"; overrun negative with icon); cycle bar hatched while running; state as Run status badge. Run card on the right: product, run progress (hatched), active and total cycle averages.
- Layout: shared row layout for assets; options were a card grid (times do not line up) and a run strip on top (six assets do not fit).
- Left out: double rings and legend, product image.
- Stories: Positive, Negative (two overruns, rejected, no product, long names).
- Reused: Location table, Metric cell, Run status badge, Progress bar, Chart card. Badge mapping: Active as Running ("Active"), Rejected as Breakdown style, No product as Inactive style (questions.md).
- Reviews: 1) FAIL: averages larger than the row hero, overrun bar solid blue. Fixed: averages at 32 px, overrun stays hatched, no target on non-running rows. 2) FAIL: hero value same size as names (conflicts with the pilot rule: hierarchy from the container, one type scale per row; kept), dead zone under the run card. Fixed: card fills the column. 3) FAIL, blocking: space inside the run card. Fixed after round 3: card grouped at the top from the first row, as tall as its content. Open, not re-reviewed: metric cells shorter on non-running rows, overrun bar looks like a nearly done cycle, averages have little weight.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-03, INFO-06 to INFO-16, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-04, INFO-05: no main KPI (row heroes only). Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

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

## Round 1 log (drafts, superseded)

### Shift throughput
- Stories: Positive, Negative, No crew target.
- Reused: T3 Hero + support, KPI tile large, Stat tile, Crew size indicator, Chart card, Hourly bar chart, Chart legend item.
- Created: `slideRender` story helper (`src/slides/_shared/slideStory.ts`), format helpers (`formatPercent`, `formatSigned`, `formatClock`).
- Changed: Hourly bar chart (`format`, `tickFormat` props).
- Checklist failures: INFO-19 (only 3 of the 6 data states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: none. The ETA tile is replaced by the average per finished hour, since a shift ends at a fixed time.

### Hourly OEE
- Stories: Positive (with an hour above 100%), Negative.
- Reused: T3 Hero + support, KPI tile large, Stat tile, Chart card, Hourly bar chart, Chart legend item.
- Created: shared slide body `src/slides/_shared/HourlyMetric.vue` (also used by Hourly counts and Units/man hour).
- Checklist failures: INFO-19 (2 of 6 data states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: hero is shift OEE (Claude idea); key question kept. See questions.md.

### Hourly counts
- Stories: Positive, Negative (long location name).
- Reused: shared `HourlyMetric` body, KPI tile large, Stat tile, Chart card, Hourly bar chart, Chart legend item.
- Created: none.
- Checklist failures: INFO-19 (2 of 6 data states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: see "Hourly OEE, Hourly counts, Units/man hour" in questions.md.

### Units/man hour
- Stories: Positive, Negative (long location name).
- Reused: shared `HourlyMetric` body, KPI tile large, Stat tile, Chart card, Hourly bar chart, Chart legend item.
- Created: none.
- Checklist failures: INFO-19 (2 of 6 data states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: see "Hourly OEE, Hourly counts, Units/man hour" in questions.md.

### Run speed
- Stories: Positive, Negative (long product and location), ETA not available.
- Reused: T3 Hero + support, KPI tile large, Stat tile, Chart card.
- Created: Progress bar (Data display), with story and Docs page.
- Checklist failures: BRAND-09 (new component pending approval); INFO-19 (3 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: product name placement (questions.md, KPI tile). The race track and car are dropped.

### Counts
- Stories: Positive, Negative (stopped now).
- Reused: T3 Hero + support, KPI tile large, Stat tile, Chart card, Chart legend item.
- Created: Line chart (Data viz), with story and Docs section. (Bar list and T2 template were committed with Run speed, documented here.)
- Checklist failures: INFO-17 not applicable to a line; BRAND-09 (new component pending approval); INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: y axis unit (questions.md).

### Pareto
- Stories: Positive (few small losses), Negative (8 problems, top 7 shown, long name).
- Reused: Chart card, Stat tile.
- Created: T2 List + support template; Bar list (Data viz) first used here.
- Checklist failures: INFO-04/INFO-05 not applicable (no target, no primary feedback); INFO-17 not applicable; BRAND-09 (new component and template pending approval); INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: sub-locations and the missing status (questions.md).

### Discrete location
- Stories: Positive, Negative (long location name).
- Reused: T3 Hero + support, KPI tile large, Stat tile, Chart card, Hourly bar chart, Chart legend item.
- Created: none.
- Checklist failures: INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: what the OEE change compares against (questions.md). The OEE change is not shown.

### Discrete station
- Stories: Positive (working), Negative (over step time, long names), Idle.
- Reused: T3 Hero + support, KPI tile large, Stat tile, Chart card, Bar list, Hourly bar chart.
- Created: none.
- Checklist failures: INFO-19 (3 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested. The hourly chart at half width is tight: below-target value labels with icons nearly touch.
- Open questions: the period of the steps value, station states (questions.md).

### Line balance
- Stories: Positive (flowing), Negative (bottleneck, long step names).
- Reused: T3 Hero + support, KPI tile large, Stat tile, Chart card.
- Created: Step flow chart (Data viz), with story and Docs section.
- Checklist failures: INFO-17 not applicable; BRAND-09 (new component pending approval); INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested. Long step names that wrap to three lines shorten the bars.
- Open questions: WIP threshold (questions.md).

### Cycles
- Stories: Positive, Negative (overrun, rejected, no product, long names).
- Reused: T2 List + support, Chart card, Bar list, KPI tile large, Stat tile, Chart legend item.
- Created: none.
- Checklist failures: INFO-17 not applicable (active cycles are hatched); INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: active versus total cycle time, Rejected (questions.md). Only the active average is shown.

### Run (Fast cycles)
- Stories: Positive, Negative (over target, one asset not reporting, long product name).
- Reused: T2 List + support, Chart card, Bar list (with target), KPI tile large, Stat tile, Chart legend item.
- Created: shared helpers `_shared/fastCycles.ts` (used by Shift (Fast cycles)).
- Checklist failures: INFO-17 not applicable; INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: colored dashes, green count badge, "Avg. to target" (questions.md). Not shown.

### Shift (Fast cycles)
- Stories: Positive, Negative (over target, one asset not reporting, OEE below target, long names).
- Reused: T2 List + support, Chart card, Bar list, KPI tile large, Stat tile, Chart legend item, `_shared/fastCycles.ts`.
- Created: none.
- Checklist failures: INFO-17 not applicable; INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: see "Run (Fast cycles), Shift (Fast cycles)" in questions.md.

### Operations
- Stories: Positive, Negative (Reliability and Compliance on), Reliability and Compliance off.
- Reused: T3 Hero + support, KPI tile large, Stat tile, Chart card, Bar list, Line chart.
- Created: none.
- Checklist failures: INFO-23 partial (long product names wrap in the half-width chart card and shorten the chart); INFO-17 not applicable; INFO-19 (3 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested. The list shows the 3 oldest items and "N more".
- Open questions: units value and sunrise time (questions.md).

### X-Bar R
- Stories: Positive (in control), Negative (out of control, long names).
- Reused: T3 Hero + support, KPI tile large, Stat tile, Chart card, Line chart.
- Changed: Line chart (`flagLow` prop, for range charts).
- Checklist failures: INFO-18 (control charts are not zero based, by design); INFO-17 not applicable; INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: capability target and spec lines (questions.md).

### Shift dashboard
- Stories: Positive (4 locations), Negative (8 locations, page 1 of 2, two stopped, long name).
- Reused: Chart card, Chart legend item, Status icon.
- Created: T4 Table template, Location table (Table), Status value (Status), Mini hourly bars (Data viz), with stories and Docs.
- Checklist failures: INFO-04/INFO-05 (no single main KPI on multiple location slides); INFO-10 (row hero uses the slide title role); BRAND-09 (new components pending approval); INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: primary feedback on multiple location slides, row hero type role, run statuses (questions.md).

### Throughput dashboard
- Stories: Positive (one location without crew target), Negative (three behind plan, crew below target, long name).
- Reused: T4 template, Chart card (one per location), Status value, Mini hourly bars.
- Created: none (the "Throughput location card" is a Chart card composition, not a new component).
- Checklist failures: INFO-04/INFO-05 (no single main KPI); INFO-16 (target in the caption, not on the compact bars); INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: what the plus or minus compares against, the orange tile (questions.md).

### Run dashboard
- Stories: Positive (one run complete), Negative (below target, quality issue, no active run, long names).
- Reused: T4 template, Chart card, Location table, Status value, Progress bar.
- Changed: Progress bar (label takes the free width before wrapping).
- Checklist failures: INFO-04/INFO-05 (no single main KPI); INFO-10 (row hero role); INFO-17 not applicable; INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested. Product names wrap to two or three lines; with 8 long names the page would need fewer rows.
- Open questions: quality circle and badge (questions.md).

### Up/Down stream
- Stories: Positive (ahead or on time), Negative (behind, a stopped line without ETA, long names).
- Reused: T4 template, Chart card, Location table, Status value, Progress bar.
- Created: none.
- Checklist failures: INFO-04/INFO-05 (no single main KPI); INFO-10 (row hero role); INFO-17 not applicable; INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested. Product names wrap to two or three lines in the progress column.
- Open questions: sign convention, row order (questions.md).

### Scoreboard
- Stories: Positive (5 locations), Negative (8 locations, below target, metrics with no value yet).
- Reused: T4 template, Chart card, Location table, Status value.
- Created: none.
- Checklist failures: INFO-04/INFO-05 (no single main KPI); INFO-10 (row hero role); INFO-17 not applicable; INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested. Must show is partial by design (4 columns).
- Open questions: which columns stay (questions.md).

### Leaderboard
- Stories: Positive (clear leader), Negative (tie for first), Start of shift (all at 0).
- Reused: T2 List + support, Chart card, Bar list, Stat tile.
- Created: none (points key is a Chart card with a list; it replaces the Points legend).
- Checklist failures: INFO-04/INFO-05 (no target, no primary feedback, by design); INFO-17 not applicable; INFO-19 (3 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: how points are earned, hourly bars (questions.md).

### News
- Stories: Positive (one page of four items), Negative (no news yet).
- Reused: T4 template, Chart card, Status icon.
- Created: News item (Content), Empty state message (Feedback), six content icons in Material icon.
- Checklist failures: BRAND-09 (new components pending approval); INFO-19 (2 of 6 states); A11Y-12, A11Y-18, A11Y-19 not tested.
- Open questions: item types and their icons (questions.md).

### Company update
- Stories: Positive (landscape image), Portrait PDF page (1 of 3), Negative (file cannot load).
- Reused: T4 template, Empty state message.
- Created: Media frame (Content). Docs section in Content; no separate story (the slide stories cover it).
- Checklist failures: BRAND-09 (new component pending approval); INFO-19 (loading and stale not built); A11Y-12, A11Y-18, A11Y-19 not tested.
- Open questions: multi-page PDFs (questions.md).

### Welcome
- Stories: Positive (three new hires, one without photo, one long name), Negative (no new hires).
- Reused: T4 template, Chart card, Empty state message, Material icon.
- Created: Person card (Content).
- Checklist failures: BRAND-09 (new component pending approval); INFO-19 (loading and stale not built); A11Y-12, A11Y-18, A11Y-19 not tested; the name uses the slide title role.
- Open questions: maximum new hires (questions.md).

### Maintenance status (proposal, definition pending)
- Stories: Positive (all running, counts under limits), Negative (active issues, counts over limits, long names).
- Reused: T4 template, Chart card, Location table, Status value.
- Created: none.
- Checklist failures: INFO-09 (five columns); INFO-24 (abbreviations spelled out with assumed meanings); INFO-04/INFO-05 (no single main KPI); INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: PM, WO, CL, OD and their limits (questions.md).

### SPC dashboard (proposal, definition pending)
- Stories: Positive (all in control), Negative (two out of control, Cpk below target, long name).
- Reused: T4 template, Chart card, Location table, Status value.
- Created: none (the "SPC statistics list" is a Location table composition).
- Checklist failures: INFO-04/INFO-05 (no single main KPI); INFO-10 (row hero role); INFO-19 (2 of 6 states); A11Y-12, A11Y-17 to A11Y-19 not tested.
- Open questions: one chart or a list (questions.md).

### Company inherited highlight (proposal, definition pending)
- Stories: Positive (headline, message, image), Negative (nothing shared).
- Reused: T4 template, Chart card, Empty state message.
- Created: none.
- Checklist failures: INFO-01 (proposed key question); INFO-10 (headline uses the secondary KPI value role for text); INFO-19 (2 of 6 states); A11Y-12, A11Y-18, A11Y-19 not tested.
- Open questions: what the slide is (questions.md).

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
