# Slide builder progress, archive

Entries moved out of `docs/agent/progress.md` on December 15, 2026: the round 1 drafts (superseded) and the round 2 entries of the slides that were later redesigned and approved. Nothing was edited. For current decisions read `docs/agent/progress.md`.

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

### Hourly OEE (pending approval)
- Pilot design kept. Chart geometry comes through the Hourly bar chart; no visible change (bars 104 px). Body moved into the shared `_shared/HourlyTargetChart.vue`, now also used by Hourly counts and Units/man hour; render unchanged.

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

### Cycles (pending approval)
- Question: is each asset's cycle on time? (kept)
- Row hero: time left or overrun in a Metric cell ("14m left" over "of 45m"; overrun negative with icon); cycle bar hatched while running; state as Run status badge. Run card on the right: product, run progress (hatched), active and total cycle averages.
- Layout: shared row layout for assets; options were a card grid (times do not line up) and a run strip on top (six assets do not fit).
- Left out: double rings and legend, product image.
- Stories: Positive, Negative (two overruns, rejected, no product, long names).
- Reused: Location table, Metric cell, Run status badge, Progress bar, Chart card. Badge mapping: Active as Running ("Active"), Rejected as Breakdown style, No product as Inactive style (questions.md).
- Reviews: 1) FAIL: averages larger than the row hero, overrun bar solid blue. Fixed: averages at 32 px, overrun stays hatched, no target on non-running rows. 2) FAIL: hero value same size as names (conflicts with the pilot rule: hierarchy from the container, one type scale per row; kept), dead zone under the run card. Fixed: card fills the column. 3) FAIL, blocking: space inside the run card. Fixed after round 3: card grouped at the top from the first row, as tall as its content. Open, not re-reviewed: metric cells shorter on non-running rows, overrun bar looks like a nearly done cycle, averages have little weight.
- Checklists: passed A11Y-01 to A11Y-11, A11Y-13 to A11Y-17, A11Y-20; INFO-01 to INFO-03, INFO-06 to INFO-16, INFO-20 to INFO-25; BRAND-01 to BRAND-12. INFO-04, INFO-05: no main KPI (row heroes only). Not verified: INFO-19, A11Y-12, A11Y-18, A11Y-19.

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

