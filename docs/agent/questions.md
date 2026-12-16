# Open questions

Older rounds of each slide are in `docs/agent/archive/questions-archive.md`. Only the latest entry of each slide stays here; search the archive for history only.

Questions the slide-builder agent could not answer, with the assumption it used. Review them with the design owner, then turn the answers into rules or update the slide.

Format per entry:

```
## <Slide or component>
- Question:
- Options:
- Assumption used:
- Where it shows: <story or file>
```

## Round 2 shared pieces
- Question: approve the new Foundations tokens `color/status/{positive, warning, negative, neutral}/subtle` and `/subtle-border`?
- Assumption used: added in Dark and Light with contrast pairs. Light warning and negative tints are very light (content colors are close to 4.5:1 on white); the border carries the tint.
- Where it shows: `tokens/tv-colors.json`, Run status badge.
- Question: the Running badge is positive (green play icon). On a row whose OEE is on target, the row shows two green signals (check on the Metric cell, play on the badge). Is that acceptable under "at most one positive icon per row"?
- Options: keep (run state is a separate dimension of the question); make Running neutral in rows and keep green for cards; drop the Metric cell check when on target.
- Assumption used: keep, as the badge table specifies. Only the check counts as the positive status icon.
- Where it shows: Shift dashboard Positive.
- Question: Crew size indicator now has `quiet` (neutral when on target). Should Run throughput switch to it too?
- Assumption used: Run throughput untouched (approved, out of scope); round 2 slides use `quiet`.
- Question: should the chart bar cap of 104 px stay? It keeps Run throughput as approved; past it, the gap grows beyond 38%.
- Assumption used: keep, documented in chartGeometry.ts.

## Shift dashboard (round 2, pilot feedback)
- Question: Light mode red OEE values on the Metric cell measure about 4:1 over the gradient top. Large text (32 px SemiBold) needs 3:1. OK?
- Assumption used: OK as large text.

## Shift dashboard (round 2)
- Question: when every location is on the same shift, should the shift name show once instead of on every row?
- Options: per row always (consistent rows); once in the column header when shared, per row only when shifts differ.
- Assumption used: per row always, since a slide set can mix areas on different shifts.
- Where it shows: `src/slides/shift-dashboard/ShiftDashboard.vue`
- Question: the last 12 hours can include the previous shift (handoff scenario). Should the bars mark where the current shift starts?
- Assumption used: not marked yet. Needs the shift start in the data.
- Question: Stopped uses a pill in status/negative/fill. INFO-05 reserves fills for the main KPI. Is a stopped line an exception that may use a fill on multiple location slides?
- Options: fill pill (stands out from below-target lines on a squint); icon and color only (round 1, reviewers found it too close to a below-target line).
- Assumption used: fill pill. If not allowed, the fallback is the icon-and-text Status value.
- Question: which run statuses exist besides running and stopped? (guide open question)
- Assumption used: only running and stopped.

## Hourly OEE (round 3, from the code facts)
- Question: the product has three target lines (minimum, target, edge-up) and four hour states (red, amber, green, star). Keep them?
- Options: all three lines and four states (product); one target (offsetTarget) and two states, met or not met.
- Assumption used: one target and two states. The key question is binary; amber cannot be read without the minimum line; the star repeats "met" on most good hours. Same as the product when company offsets are off.
- Question: the product colors on the unrounded value, so "85%" can be red against an 85% target. Fix?
- Assumption used: show one decimal and decide met or not on the value as shown. Differs from the product by at most 0.05 points.
- Question: huddle icons above the bars (product). Keep?
- Assumption used: no. They answer a different question and read as a status; huddles live on the Scoreboard.
- Open for later scenarios: an hour with no planned rate shows 0% with target 0 and counts as met by the formula. Proposed: show it as an empty slot. Not in the first pass.
- Where it shows: `src/slides/hourly-oee/HourlyOee.vue`

## Hourly counts (round 3 plan)
- Decision (code versus guide): today the bar color follows the hour's OEE status (green, amber, red). The plan colors by count against the hour's own target (outCount >= offsetTargetQuantity), which agrees with today's green; amber versus red (minimum target, not drawn) is dropped because it does not answer "met the target?". Confirm with the user.
- Decision: the target line is stepped per hour (planned stops and partial hours change it), so the Hourly bar chart needs an optional per-hour target. Same need for Units/man hour.

## KPI tile, large and Stat tile (all slides)
- Question: product names are never cut (INFO-23), but the tile subtitle is one line with an ellipsis. Run throughput cuts long product names today.
- Options: let the subtitle wrap to two lines (the 380 px tile has no room without shrinking the value); move the product name to a card where it can wrap; allow the ellipsis only in the tile.
- Assumption used: new slides put the full product name where it can wrap (progress bar label, table cell) and keep the tile subtitle short (SKU, shift, start time). Run throughput is unchanged.
- Where it shows: Run speed, Run dashboard, Up/Down stream.

## Pareto (round 4.1, 2026-12-16)
- Output lost vs time lost: an equivalence only for downtime stops with no units entered (output = time x the run's rate). Stops with scrap add the units; slowdowns subtract what the line still made; Quality is mostly units; Speed loss has no time. Decision: both numbers on one label, "380 cases · 27m" (middle dot, not "="), Time lost column removed; total in the same format.
- Column header row removed: card title "Lost output by problem this shift", units written on every value.
- "+N more" is the last table row, muted, no bar (a sum of several problems could outgrow real bars and break the ranking), "3 more problems" and "130 cases · 18m".
- Legend moved to the bottom (Fast Cycles slot): "Color:" square swatches for the four types | divider | "Shape:" neutral circle Unplanned, neutral asterisk Planned. New ChartLegendItem type `marker` and swatch color.
- Empty: EmptyState (as News and Welcome), icon check_circle, "No problems this shift", detail "Stops, slowdowns and rejects logged on {location} appear here."; total and legend hidden.
- Still open (user): Light red (Availability) vs amber (Performance) under color blindness. Options: keep color only / write the type in each row after the name ("· Availability", body, text/secondary). Recommendation: the row word, only if the A11Y-12 check fails.

## Operations
- Question: what are the units value (-390 EA) and the time next to the sunrise icon? Do Data sheets and Maintenance show counts?
- Options: units against plan for the run; units against plan for the shift. The sunrise time may be the shift start or the run ETA.
- Assumption used: units against plan for the run (signed, with status); the sunrise time is not shown, the ETA is. Open items are counted and listed by time open; breakdowns are negative, a lone data sheet is a warning.
- Where it shows: `src/slides/operations/`
- Answered by the source note (December 2026): -390 EA is units ahead or behind the run schedule (output minus min(planned quantity, planned rate x target % x theoretical minutes)); the sunrise time is the shift start; Data sheets and Maintenance show counts above 0. The product has no item lists, so the round 1 and 2 list by time open is dropped: the plan shows three counts.
- Question: the KB says breakdowns need Reliability and data sheets need Compliance, but the code has no switch (panels always there). Should the slide hide them when the module is off, and which module does Maintenance belong to?
- Assumption used: guide intent kept. Reliability off: the band ignores breakdowns. Compliance off: the data sheets row is left out. Maintenance always shown.
- Question: severity of the counts. The product turns every count above 0 solid red and pulsing.
- Assumption used: counts above 0 are warning (work waiting for a person); negative is kept for a breakdown waiting for response or with no response; an accepted breakdown is warning. Exactly on schedule is neutral "On schedule" (the product shows a red "-0").
- Difference logged: the breakdown is shown in the Status band, not as the product's full screen takeover; the countdown overlay and the status page background are out of scope (shared slideshow overlays).

## X-Bar R
- Question: which statistics are needed, what Cpk target applies, and should USL and LSL be drawn?
- Options: Cp and Cpk only; add Pp and Ppk; draw spec lines on the X-bar chart.
- Assumption used (round 3, replaces round 2): Cp and Cpk both neutral, because the product has no capability target or pass mark anywhere (source note). If the user wants 1.33, Cpk would get a warning below it. Spec limits as the detail of Cp; UCL, center and LCL drawn at the current (latest) limits, flat. "In control" is the product's own status: the enabled rules (limits and pattern rules) on the latest sample; negative when a point is beyond UCL or LCL, warning when only pattern rules fail.
- Question (round 3): the guide asks for the range chart "with its limits", but the data has no range limits or R-bar (no R chart rules in the server). Options: draw the range chart without limits (built); compute R-bar and UCL = D4 x R-bar on the TV side (a number the product does not have and the status ignores); ask the server to add them. Assumption used: no limits on the range chart.
- Question (round 3): the status is the product's latest sample ever, which can belong to an earlier run while the charts show only the current run. Should the status be limited to the current run? Assumption used: product behavior, labeled "Latest sample".
- Question (round 3): the product draws limit lines that step per sample. Assumption used: the current limits drawn flat (steps only in the first 25 samples and every 25th).
- Where it shows: `src/slides/x-bar-r/`

## Multiple location slides (Shift dashboard and the rest)
- Question: INFO-05 allows one primary feedback per slide, but a multiple location slide has one KPI per row. What is the main KPI?
- Options: no Status band, each row's hero value carries a secondary status; a summary band ("6 of 8 lines on target") above the table; the worst line as hero.
- Assumption used: no Status band. Each row has one hero column (larger value with its status icon) and the other cells stay secondary.
- Where it shows: `src/slides/shift-dashboard/` and the other multiple location slides.
- Question: there is no type role for a table hero value. Is the slide title role (Geist Bold 44) acceptable, or should a table value role be added to Foundations?
- Assumption used: Status value `lg` uses `--rz-tv-type-slide-title`. Foundations unchanged.
- Question: which run statuses exist besides running and stopped?
- Assumption used: Running (positive) and Stopped (negative), always with a word.

## Throughput dashboard
- Question: what does the plus or minus amount compare against (plan to date or pace), and what does the orange tile mean?
- Assumption used: units ahead or behind the plan to date. Orange (warning) is not used; ahead or on plan is positive, behind is negative. Four locations per page (2 x 2 cards); more locations go to the next page.
- Where it shows: `src/slides/throughput-dashboard/`

## Run dashboard
- Question: what do the quality circle and its number (for example 209) represent, and what is the quality target?
- Options: first-pass quality percent; count of rejected units; open quality checks.
- Assumption used: first-pass quality percent with its status against a 98% target. The count badge is not shown.
- Where it shows: `src/slides/run-dashboard/`

## Up/Down stream
- Question: does a negative value mean ahead or behind schedule, and should rows follow the process flow?
- Assumption used: positive = ahead, negative = behind, always written in words ("14m ahead", "34m behind") so the sign never has to be read. Rows follow the process flow, upstream first; the order is configured, not sorted.
- Where it shows: `src/slides/up-down-stream/`

## Scoreboard
- Question: which Scoreboard columns are required? INFO-09 allows 4 metric columns; the current slide has nine.
- Options: keep shift OEE, start, average changeover and Victory Points (built); swap in ramp up, power hour, huddles or SKUs per persona; a second page of columns.
- Assumption used: shift OEE (row hero), start in minutes late, average changeover against a 30 min target, Victory Points (neutral). Ramp up, power hour, huddles, SKUs and the counts sparkline are dropped. Start: on time or early is positive, late is negative.
- Where it shows: `src/slides/scoreboard/`

## Leaderboard
- Question: how are points earned each hour (4, 2, 1, 0), and are the hourly bars needed here?
- Assumption used: 4 above target, 2 on target, 1 close to target, 0 below target (labels to confirm). Hourly bars are dropped; each row says the gap to the leader and the last hour's points. Points are neutral: no status, no trophy, no brand red.
- Where it shows: `src/slides/leaderboard/`

## News
- Resolved (December 2): only line log messages sent as Alert, High five, Good catch or Rally cry; plain messages never show. Compact log rows: type (icon and word), message with its line breaks, time at the right ("Yesterday, 10:56 PM" within 24 hours). No ticker, no pages: the last row is cut and the list scrolls once halfway through the slide's time.
- Resolved (December 2): Rally cry is blue, with the new `status/info` tokens (content, subtle, subtle-border).
- Resolved (December 2, closed): 5 or more messages as square rows of one log card, 1 to 4 as one rounded card each. Every type has a tinted icon tile. A new message is a rounded highlighted card inside the log (soft gradient and border in its type's tone, tile keeps its tint) and reads "New, 6:45 PM" in the time's own style. The cut row dims to 45%.
- Question: should the ticker come back as a footer variant with scrolling text? Assumption used: no ticker in this version (BRAND-01).
- Question: what counts as new? Assumption used: a message shown on the slide for the first time (the data sets `isNew`). If most messages are new (for example the first showing of the day), the highlight loses its meaning; a cap could apply.
- Question: are the items the last 24 hours or the current shift? Assumption used: the last 24 hours, newest first.
- Pending: Figma variables for `status/info/content`, `status/info/subtle` and `status/info/subtle-border`.
- Where it shows: `src/slides/news/`

## Company update
- Resolved (December 1): one image or PDF, no text, same layout as Highlight. A PDF shows the pages that fit in one view (at most 3).
- Resolved (December 1): a Company update is created, edited and removed in TV configuration. Empty state: "No file attached" / "Add an image or PDF to this company update in TV configuration, or remove it."
- Question: should the slide say when a PDF has more pages than fit (for example "2 of 5 pages")?
- Assumption used: no indicator; only the pages that fit are shown.
- Where it shows: `src/slides/company-update/`

## Welcome
- Resolved (December 1): users created this week in a location, site or organization, header "Welcome to <location> this week!". 1 to 3 side by side; 4 or more in a 3 x 3 grid with the highlighted user in a large card; more than 9 cut the next row and scroll as the highlight moves.
- Resolved (December 3): rounded square photos (always a 4:5 portrait in the large card, the square avatar without a photo), background color from the photo instead of the ring (the active grid card has the same ambient background as the large card), job title on every card (only the name when it is not filled in Admin), and a container with a "New this week!" top bar and the company logo for every layout. 1 to 3 users show 4:5 portraits too; the cut row is a 48 px strip that dims to 30%.
- Question: what does "this week" mean, the calendar week (Monday to Sunday) or the last 7 days? Assumption used: the current calendar week.
- Question: in which order do users show and get highlighted? Assumption used: creation order, oldest first; the highlight moves to the next user each time the slide comes back.
- Where it shows: `src/slides/welcome/`

## Maintenance status (proposal)
- Question: what do PM, WO, CL and OD stand for, and when does a count need attention (CL shows red at 517)?
- Options: PM = preventive maintenance due, WO = open work orders, CL = checklist items open, OD = overdue tasks (assumed).
- Assumption used: those meanings, spelled out in the headers, with assumed limits (PM 5, WO 10, CL 50, OD 1). At or above the limit is negative with its icon; below stays neutral. Five columns break INFO-09 (4 metric columns); dropping one count is an option.
- Where it shows: `src/slides/maintenance-status/`

## SPC dashboard (proposal)
- Question: what does the slide show when it has data, one chart or a list of characteristics?
- Options: a list of characteristics with their control status (built); one X-bar chart per location; the X-Bar R slide per characteristic.
- Assumption used: a list, one row per characteristic, with control status (hero), latest value, control limits and Cpk against 1.33. The charts live on X-Bar R.
- Where it shows: `src/slides/spc-dashboard/`

## Highlight and Company inherited highlight
- Resolved (December 1): defined by the product owner. One slide, `src/slides/highlight/`; the old proposal is removed.
- Question: build a text only case? Today a highlight with text and no attachment shows nothing.
- Options: keep showing nothing (or the empty state); show the text alone, centered, at the content role.
- Assumption used: not built. The slide shows the empty state when there is no attachment.
- Question: where should long text stop?
- Proposal: the slide stops at 10 lines (about 900 characters at 90 per line) with an ellipsis, and the attachment keeps at least 40% of the body. In TV Setup, limit the field to 500 characters: about 6 lines on the TV, so the image stays above half the body and the text reads in under 30 seconds at a normal pace. Nothing scrolls.
- Question: a loading spinner loops, and A11Y-13 says nothing loops. Accept the spinner as an exception for loading?
- Assumption used: spinner as requested, stopped with reduced motion (A11Y-14). If accepted, A11Y-13 should name the exception.
- Question: the new `content` type role (Inter Regular 32/40) needs a Figma text style.
- Where it shows: `src/slides/highlight/`, `src/components/content/AttachmentView.vue`

## Round 2 proposals and remaining assumptions
- Maintenance status: PM, WO, CL and OD are spelled out as Preventive due, Work orders, Checklist items and Overdue, with limits 5, 10, 50 and 1. Confirm the meanings and limits.
- SPC dashboard: one row per characteristic (control status, latest value against the control limits, Cpk). The data has no spec limits or target, so they are not shown. Confirm the data and whether a full chart is wanted for the worst characteristic.
- Leaderboard: what earns 4, 2, 1 or 0 points in an hour is not on the slide; the key only lists the values.
- Scoreboard: ramp up, power hour, huddles and SKUs are left out (four columns). Confirm which columns plants need.
- Up/Down stream: positive schedule minutes are read as ahead.
- Run speed: a late finish is a warning (amber) while behind pace is negative on the hero.

## Welcome
- Question: the six avatar colors (`color/avatar/background-1` to `6`) are new Foundations tokens. Add them as Figma variables in both modes?
- Question: the ambient background of the large and side-by-side cards blurs the photo at 80 px with 70% opacity (45% in Light). Confirm the strength on a real TV.
- Pending (December 3): remove the `color/border/highlight` Figma variable.
- Question: where does the company logo come from (company settings, TV configuration) and in which formats? Assumption used: an image for Light and an optional Dark variant; without a Dark variant the Light one shows in both modes.
- Where it shows: `src/components/content/PersonTile.vue`, `src/slides/welcome/`

## Shift throughput (round 3 plan)
- Question: does the shift have a planned total ("of 3,520") and start and end times in the data? No capture, definition or guide item shows them; round 2 mock data had them.
- Options: show the plan total after the hero value when it exists; leave it out (gap to plan only, as in the captures).
- Assumption used: none. The plan leaves them out until confirmed; the gap to plan answers the question without them.
- Where it shows: `src/slides/shift-throughput/ShiftThroughput.vue` (plan header).

## Run speed (round 3 plan)
- Question: which rate is "pace" in "97.5/Min (23.5 Above Pace)"? It is close to the on-schedule rate but not equal in two of three captures.
- Assumption used: the slide shows the pace speed and the ahead value the product provides; it does not recompute them.
- Question: why is the ETA empty in both new captures while the line runs?
- Assumption used: "Not available" without a reason; no planned finish exists in the data, so the ETA stays neutral.
- Checked (round 4): the ghost position equals the pace rate x elapsed time, where pace rate = speed minus the "above pace" gap (KB: 74/min; Light capture: 95.5/min). It is not the on schedule rate (66.1, 94.7) nor the planned rate. Question for the product team: how is the pace rate computed?
- Checked (round 4): the KB ETA (7h 7m) equals the remaining units at the pace rate, not at the current speed (5h 24m). Confirm, so the slide copy says the right thing.
- Proposed tolerances, to confirm: speed on pace within 2% of the pace rate; position on pace within one minute of output at the pace rate.
- Car asset (Downloads/formula-one_8608298.svg) looks like a third-party icon: confirm the license or attribution before shipping.

## Units/man hour (round 3 plan)
- Decision (code versus guide): today the bar color follows the hour's OEE status. The plan colors by rate against the hour's own target rate. Both share the same man hours, so this equals outCount >= offsetTargetQuantity: same rule as Hourly counts, agrees with today's green; amber versus red is dropped. Confirm with the user.
- Decision: one decimal on values and targets (rates of a few units per man hour; today 1.4 and 1.6 both read as whole numbers).
- Decision: an hour with crew size 0 (no man hours) is an empty slot with the target broken, not a red 0, and is left out of the count. Open: a whole shift with no crew entered (today: zero bars and an undefined target). Options: skip the slide like "no shift"; show the empty chart with a "No crew size entered" note. Recommendation: skip, like no shift. Not in the first pass.
- Note: "man hour" is the scheduled crew over clock time (not people clocked in; stops not removed). The title keeps the product term "per man hour".
- Where it shows: `src/slides/units-man-hour/UnitsManHour.vue`

## Run (Fast Cycles) (round 3 plan)
- Decision (code versus guide): today "Avg. time" is the average ACTIVE time of finished cycles and "Avg. to target" mixes sets (open cycles add their target but no time; cycles with no target add 0). The plan shows one run number on the same basis as the asset bars: average TOTAL cycle time of finished GOOD cycles that have a target, against the average total target of those cycles, with the gap in the Status band. The active average is dropped (no target here; it is the Cycles slide's measure). Confirm.
- Coherence: Shift (Fast Cycles) should use the same definition over the shift's cycles (its "Avg. time" is already total time).
- Decision: per asset rows are neutral under target; warning in the grace period, negative over target. An asset with no open cycle shows "No cycle running" (today red or orange 00:00). The cycle history dashes are dropped.
- Question: the run count prints without a unit ("11 of 12"). Plan shows the run's unit when present. Confirm the run carries one for cycle locations.
- Where it shows: `src/slides/run-fast-cycles/`

## Shift (Fast Cycles) (round 3 plan)
- Decision: "average time against target" uses one set, finished GOOD cycles of the shift with a target: average total time against the average of their total targets, the gap is the hero. Open cycles are excluded (the product counts them as on target). The status uses the location grace period as a warning band, like the asset bars. Confirm.
- Question: yield is never calculated for cycle locations (always 0%). Plan drops it from the slide. Is there another quality measure for cycles (rejected cycles?) the guide meant?
- Question: "Problems" counts problem types (plus possibly one unaccounted loss row), not occurrences. Plan labels it "problem types this shift". Keep, or drop?
- Decision: shift units are a converted quantity (for example lb): whole numbers with thousands separators and unit, one decimal below 10.
- Question: the OEE target the product compares with (offsetTarget) is not confirmed for cycle shifts.
- Where it shows: `src/slides/shift-fast-cycles/`

## Session notes, 2026-12-04 (coordinator)

- Units/Man Hour, review round 1 returned RETURN on two findings that apply equally to Hourly Counts and Hourly OEE (both passed): (1) the card title "Cases per man hour: N of M hours on target" repeats the unit next to the slide name "Units/Man Hour"; (2) the on-target count is the smallest text on the slide. The coordinator did not change the slide in this session so the three sibling hourly slides stay consistent. Decision for the user: make the count a bolder type role or a pill with the status icon on all three at once, and decide whether the unit stays in the card title.
- X-Bar R, review round 1 asked for UCL(R) and R-bar limit lines on the Range chart (guide must show: "limits"). The coordinator did not add them: the product sends no range limits, so they would be invented. Decision for the user: accept a Range chart without limits, or ask the server to send them.
- Operations, review round 1 asked for progress to plan and a second target reference. Applied: OEE target as a second line. Not applied: progress bar to plan (the plan excludes it) and a single negative status per card. Decision for the user.

## Counts (round 3.2)
- Unit, answered from the code: the vertical axis is the location unit of measure per minute. Counts are summed in the location unit and the planned rate is converted from the product unit into the location unit before it is drawn, so the product unit never reaches the chart. Decision: name only the location unit, once, in the card title "<Unit> per minute" (for example "Cases per minute"); the current value and the planned rate show "/min" without a unit name. Name source is `location.unitOfMeasure`, not the reporting unit.
- Assumption used: when the location unit name is empty or generic ("unit", "each", "EA"), the title reads "Units per minute". Confirm which generic names exist in plant setups.
- Open (product behavior): if the unit conversion fails, the product draws the unconverted planned rate (product unit) on a location-unit axis. The TV payload cannot detect it.
- Key question changed in the plan (proposed for the guide): "Is the line holding its planned rate through the shift, and where did it stop or slow down?" Reason: the code check found the old question only partly matched; the chart compares against the planned rate and marks stops, slowdowns and the current rate. Intent (steady rate) kept. Must show proposed: count rate per minute over the shift; planned rate per run; stops and slowdowns; current rate against the planned rate.

## Cycles (round 8 plan, business change, 2026-12-08)
- Plan: "Round 8" block at the top of `src/slides/cycles/Cycles.vue`. Source: `docs/agent/wireframes/cycles-business-change.md`.
- Key question change (proposal for the guide, not edited): "Is each asset's cycle within its target time, and which ones are past the grace period?" Why: the active target is removed, so "on time" has one meaning (elapsed vs target cycle duration = TMIN / OEE target), and past grace is where the platform opens a stoppage to allocate.
- Must show proposal: time left or time past target per asset; overrun within grace vs past grace; asset state (Active, Inactive, Rejected, No product; Overrun is a timing result, not a state); run progress; average cycle time of finished cycles. "Average active cycle time" leaves the must show (no target to read it against).
- Decision: target T rounded to whole minutes once per run section; all comparisons use it. Confirm against how the platform rounds (seconds) when it opens the stoppage.
- Decision: past grace is strictly greater than T + G; G = 0 means red right past T (as Fast Cycles).
- Decision: grace source is the location cycleGracePeriod or the product's grace on its cycle target (product wins, as the iPhone operations view). Confirm with the business.
- User question 1 (accessibility): icons back in the time column (warning triangle amber, negative octagon red) in a reserved slot on every row, so alignment holds. Without them amber vs red is color only (A11Y, CLAUDE.md). First pass builds the icons.
- User question 2: drop "Active avg." (recommended) or keep it as a neutral number.
- User question 3: run average colored by the same thresholds as the bars (amber past T, red past T + G). First pass does.
- User question 4: newest cycle already finished, no new one open: show the frozen bar with "Finished" in the time column (proposal, handoff).
- User question 5: Cycles Rejected uses `delete` (requested) in negative red; Fast Cycles rows use `delete` in warning. Same icon, two colors across slides. Keep, or align.

## Discrete location and Discrete station (round 4 plans, user feedback, 2026-12-08)
- Plans: "Round 4" headers in `src/slides/discrete-location/DiscreteLocation.vue` and `src/slides/discrete-station/DiscreteStation.vue`.
- Key question proposals (guide not edited): Location "How many units has this line finished this shift, and is its OEE on target?" Station "Is the current step on time, and are this station's steps on target this shift?" Why: "pace" can only be judged by OEE vs target (location) and by step time vs target, now and over the shift (station).
- Proportions: two cards in a row split 2/3 + 1/3 (Shift throughput); three cards split 1/2, 1/4, 1/4.
- Location decision: OEE becomes a Stat tile with its target in the footer (positive "Above target 80%", negative "Below target 80%"). The hero band keeps the verdict in words only ("On pace" / "Behind pace"), no OEE numbers, so band and card do not repeat each other. Both use the same comparison. Open: the verdict appears twice (band and OEE footer icon); the user asked for both. Confirm, or make the OEE footer neutral "Target 80%" when on target (CrewSizeIndicator quiet rule).
- Location decision: cycle time shows its unit ("10:42 min", "1:05 h"), same formatter as the station timer.
- Station decision: timer with unit ("2:44 min" under one hour, "1:42 h" from one hour, seconds dropped at hours).
- Station decision: average step time as a Stat tile, "Under target 10:30" positive / "Over target 5:00" negative. Replaces round 3's neutral-when-on-target (user asked for the feedback).
- Station recommendation (user decides): steps completed as the total in the hourly chart header, Quality left out while no station value exists (product placeholder). Fallback B: three top cards (hero 1/2, average 1/4, fact card 1/4 with steps and quality "Not tracked").
- Station decision: compact pareto (BarList variant "behind"): count prefix, name, whole minutes; bar behind the name on a new tint token (color.data.neutral-subtle) with a solid data/neutral end edge; 3 rows plus "+N more, Xm"; long names wrap and the bar grows with the row (stated exception to fixed bar thickness).
- Open for the product team: station quality yield (does a value exist?); whether time lost should round to minutes on TV (platform does).

## Line Balance (round 4 plan, user brief and wireframe, 2026-12-11)
- Plan: "Round 4" header in `src/slides/line-balance/LineBalance.vue`. Sources: `docs/agent/wireframes/line-balance-brief.md` and `line-balance-wireframe.webp`. Supersedes the round 3 rules above (queue after the last step, "Most waiting" title, exclusive safe range lines).
- Scenarios: base "Balanced line" (42, 39, 35, 32, 29 completed; WIP 3, 4, 3, 3; all neutral) and negative "Pile-up before Wiring" (the wireframe numbers). Thresholds Low <= 2, High >= 5 in both.
- User question 1 (key question, guide not edited): "Where is work piling up between stations, and which station is running short?" Default: used in the first pass. Why: the brief's purpose names bottlenecks and starvation.
- User question 2 (title): keep "Steps completed per station" in the regular chart title size (not large), because every node labels itself and the bars have no other label; the visual weight goes to the WIP nodes. Alternative: "Work in progress between stations" with bars labeled "38 done". Default: keep.
- User question 3 (Bottleneck rule): the brief shows "Bottleneck" whenever max incoming WIP > 0, which marks a healthy station on every balanced shift. Default: the marker keeps the brief's presence rule (max > 0, ties mark all) but says "Bottleneck" (neutral pill) only when that station's incoming WIP is High; otherwise, or with no upper threshold, it says "Most WIP" in quiet secondary text. Not red: the High node next to it already carries the status.
- User question 4 (icons, A11Y-10): High = negative octagon (dangerous) + "High"; Low = warning triangle + "Low", each with its status subtle tint. The brief uses one warning icon in red for both. Default: split. Why: different status shapes, and Low is common at shift start, so it should not shout as loud as a pile-up.
- User question 5 (size): node value 32 px (md, chart-value) on a container; readable as text to about 14 ft on a 55 in TV, as a key value to about 6 ft. 44 px would reach about 19 ft / 8 ft but caps the line at 5 stations (32 px fits 6). Default: 32 px.
- User question 6 (header summary): "Work in progress (WIP) alerts: Low ≤ 2 · High ≥ 5 units", body role, text/secondary, same baseline as the title; single bound "Work in progress (WIP) alert: High ≥ 5 units"; hidden with no thresholds. Default: this wording.
- User question 7 (axis): Y axis and gridlines dropped (the brief asks for them). Bars carry their values, gridlines look like the connectors at distance, and the axis gutter takes width the nodes need. Baseline kept. Default: dropped.
- Rule conflict: the brief's fixed node size vs A11Y-17 (never fix a text box height). Default: one shared minimum size (176 x 100) for all nodes in every state; if text needs more, all nodes grow together.
- Data gaps for the user: WIP has no age; the queue after the last listed step is in today's data but not in the brief model (dropped); thresholds are per location, not per buffer; bars are shift totals while WIP is live, so at shift start every node can show Low; no unit name; where thresholds are set and their usual values are not confirmed.
- Handoff: the layout fits up to 6 stations at full node size. 7 to 14 stations need a compact node (number only, "WIP" named once in the header), which changes the brief's node text. To ask when the handoff scenarios start.

## Run (Fast Cycles) (round 4 plan, business change, 2026-12-15)
- Plan: header of `src/slides/run-fast-cycles/RunFastCycles.vue` (replaces rounds 1 to 3). Designed for the proposed cycle logic (T = TMIN / OEE target, overrun amber, past T + grace red, active target removed), pending implementation.
- Key question change (proposal for the guide, not edited): "Is each asset keeping its cycles within target on this run?" Why: the reliable answer is per asset (source note); "keeping" covers the cycle running now (where the crew acts) and the run's finished cycles (whether the asset holds the pace). Guide's run level question kept only as one consistent run average.
- Decision: one cycle status vocabulary shared with Cycles and Shift (Fast Cycles): within / overrun / past grace, plus Rejected, No product, No cycle running. cycleTiming moves to `_shared` in seconds.
- Decision: within target is neutral blue, not green (business text says green; approved Cycles and status economy use neutral).
- Decision: run id and reference, the active average and today's "Avg. to target" are dropped.
- Open 1: the OEE target is not in the TV payload today. Which one sets T: location or product target as configured, or the run's offset target the platform uses for OEE (run target plus site offset)? Recommendation: the server sends T (and grace) per run, so TV and stoppage generation agree.
- Open 2: grace source. TV uses only the location grace today; Cycles plan uses product over location. Recommendation: the same grace the platform uses to open the stoppage.
- Open 3: run average. Does averageCycleSeconds include rejected cycles and planned overrun? Recommendation: finished GOOD cycles, total time.
- Open 4: maximum number of assets per fast cycles location (no cap in code). First pass up to 6 rows.
- Open 5: show Active / Inactive per asset (data exists in the cycle model, not used here today)? Recommendation: no.
- Open 6 (engineering): data is read once per slide appearance; with cycles of a few minutes a finished cycle keeps growing on screen and turns red. Recommendation: refresh cycles at least every cycle or each 30 s.
- Open 7: run count unit for cycle locations (outCount may be 0 without a unit conversion, not confirmed).

## Run (Fast Cycles) (round 5 plan, user mockup, 2026-12-15)
- Plan: header of `src/slides/run-fast-cycles/RunFastCycles.vue` (replaces round 4). Layout from the user's mockup: shared run card on top; table in three parts (Asset | Current cycle | This run & last 12 cycles) with a divider before part 3.
- Key question unchanged: "Is each asset keeping its cycles within target on this run?" Hero moves from the current cycle bar to the "This run" card per asset. Must show changes (proposal for the guide, not edited): adds asset state icon (Active / Inactive) and optional asset subtitle; the history becomes 12 color squares; run result "N of M within target" per asset is the answer.
- Decision (user): Rejected and No product do not count in N of M and do not appear in the history. Planner check: no problem found. Note: a rejected cycle that ran past grace (a stoppage was opened) leaves no trace in the history; acceptable because the stoppage is allocated elsewhere.
- Confirmed dependency (user): asset state reaches the TV. Expected field: the open cycle's current status period (`Cycle.statusPeriods`, `getCurrentStatusPeriod()`, ACTIVE / INACTIVE), already in the run payload (server CycleEx) and unused by TV today. Alternative in the same payload: `Cycle.runningPeriods` (AVAILABLE / UNAVAILABLE, CycleDowntime flag). Engineering confirms which one.
- Decision: state label "Inactive" (pause icon), not "Stopped": matches the data (INACTIVE) and Cycles; "Stopped" is the line run state (negative, stop icon). Confirm with the user.
- Proposal for the business ("This run" status): share of the run's finished GOOD cycles within T. >= 80% neutral blue (info tint, no icon), 50 to 80% amber (warning icon), < 50% red (negative icon); fewer than 5 finished cycles neutral. 80 / 50 / 5 are placeholders.
  - Alternative B: the asset's average cycle vs T (blue <= T, amber <= T + G, red beyond). Ties to the OEE target directly (avg <= T means TMIN / avg >= OEE target), no new thresholds, but then the card should show the average, not N of M, or number and color can disagree (9 of 19 within target yet blue).
  - Alternative C: share >= OEE target. Rejected: no logical link between a share of cycles and the OEE target.
  - Alternative D: cycles past grace in the run (stoppages opened) as the red trigger. Could combine with A; open.
  - Unknown: thresholds and minimum sample; whether cycles lengthened by a planned stop (planned performance problem; the server removes planned overrun from its averages) count as a miss; which T judges a cycle if the OEE target changes mid-run (plan: current T).
- Decision: no mark inside the squares (color only, user); empty slots are outlines only when the asset has fewer than 12 finished cycles.
- Decision: no hatch on Inactive bars here (the icon carries the state). Cycles has the hatch: keep or drop when Cycles adopts the shared pieces (user).
- Shared pieces: new `CycleRunCard` (Run Fast Cycles, Shift Fast Cycles, Cycles) and `CycleHistorySquares`. Cycles changes listed in the plan, to apply only when the user publishes Fast Cycles.
- Still open from round 4: T and grace not in the payload (server should send them), data read once per appearance (refresh), up to 6 asset rows, run count unit.

## Cycles consistency update (round 11 plan, 2026-12-15)
- Plan: "Round 11" block at the top of `src/slides/cycles/Cycles.vue`. Why: the user approved Run (Fast Cycles) and asked that all cycle slides read the same. Key question, data, timing rule and hero unchanged; only the finish moves to the Fast Cycles grammar.
- Agreed with the user (via the coordinator): shared `CycleRunCard` on top with "Target" out of the table header; asset state as one icon before the name (Active green play, Inactive gray pause, Rejected red trash, No product gray block); legend "Within target", no Active / Inactive entries; no hatch on Inactive bars (bar solid, color = timing); chart marks on fill tokens, texts and icons on content tokens; one Rejected (red, trash) in both slides; card progress states as the shared card. No history cells in Cycles.
- Decision (data check): Cycles times are whole minutes (product shows hours and minutes, never seconds), so no m:ss. The card gets bare whole minutes and the single "m" marker: "Avg. cycle 56 • Target 60 m".
- Decision: chart column header "Current cycle" (as Fast Cycles); the delta column header is empty.
- Decision: RunStatusBadge variant "icon" replaces "plain"/"compact" (Cycles was the only user); RUN_STATE `rejected` becomes negative; `scrap` and `unassigned` are removed. Side effect: Shift (Fast Cycles) rows (AssetCycleRows, not approved, back to not started) show Rejected in red too.
- Decision: CycleBars `inactive` hatch and ChartLegendItem type `inactive` are removed (Cycles was the only user).
- Kept: layout, row heights, scale x 1.25, clamp, end label rule, zero axis, uncontained red zone, delta icons in the reserved slot, Rejected band, run average rule.
- Dependency: the card form of Fast Cycles round 5.7 (Target highlighted, single unit marker). The Builder uses it as shipped and does not fork it; if it cannot take bare minutes plus a marker, stop and report.
- User question 1: past 60 minutes, keep the card in minutes ("Avg. cycle 72 • Target 90 m", recommended: both numbers in one unit) or switch to hours and minutes (then the single marker does not fit).
- User question 2: No product chart cell. Change the amber band to the gray flat line of Fast Cycles (recommended: matches the gray state icon) or keep the amber band (approved in round 5).
- User question 3: Inactive cycle within target. Show "39m left" like Active (recommended: with no "Target" header the column must say one thing, time to target; the icon says Inactive) or keep round 10's "21m inactive".
- For Ops at close: update the Cycles row in `docs/agent/approved-slides.md` (no hatch, no Target column, state icon before the name, shared run card).

## Shift (Fast Cycles) (round 4 plan, 2026-12-15)
- Plan: "Round 4" block at the top of `src/slides/shift-fast-cycles/ShiftFastCycles.vue`. Replaces round 3 (round 3 questions on yield, problem types and units are answered by the Researcher note and kept as decisions).
- Key question change (proposal for the guide, not edited): "Is each asset keeping its cycles within target this shift, and is the shift producing at its target?" Why: the guide's "Is the shift on cycle time target?" only partly matches the code (Researcher). The Researcher proposed "Is this shift producing at its target, and which assets are running late right now?"; the plan keeps its substance and uses the Run (Fast Cycles) wording the user approved for the per asset part, so the two slides ask the same question at two scopes.
- Decision: the table is grouped by the product of each asset's current cycle, one product strip per group (Run card content minus progress), so the shared target line stays true per product. Assets with nothing running or a No product cycle go last without a strip.
- Decision: average against target per product (finished GOOD cycles of that product in the shift, total time, against its T). No shift wide average (no single target with several products). Replaces "Avg. time" and "Avg. to target".
- Decision: yield is not shown (never computed for cycle locations). The green badge is replaced by OEE or OAE with its target, negative status only below target.
- Decision: "On target / Completed" and the last 12 cycles count the shift; each cycle is judged against the T of its own product.
- Open: more than 6 assets (page or shrink); T per product and G not in the payload (as Run).
- Where it shows: `src/slides/shift-fast-cycles/`

## Shift (Fast Cycles) (round 4.1 plan, 2026-12-16)
- Plan: "Round 4.1" block at the top of `src/slides/shift-fast-cycles/ShiftFastCycles.vue` (user feedback on the round 4 first pass).
- Key question narrowed (proposal for the guide): "Is each asset keeping its cycles within target this shift?" OEE, units and problem types become shift context.
- Decision: hero = shift total "On target / Completed" (sum of the row cells, same 80 / 50 / 5 rule, badge and icons as the row cell, no percentage). Rejected as hero: per product average (two values with two products, hides spread; stays in the strips) and OEE (output based, can be absent, does not match the rows).
- Decision: top row 100 px: hero card (widest, tinted, 44 px value) + three compact KPI cards (32 px values, no tint). OEE red below target, neutral otherwise (not positive: the hero holds the one check).
- Decision: rows back to 80 px. Budget on the 892 px body: 24 + 100 + 24 + table 670 (header 66, 2 strips x 56, 6 rows x 80, lines 12) + 16 + legend 40 + 16 = 890. Max 6 assets, up to 2 groups.
- Decision: group separation: strip on background/default across all columns, 4 px border/subtle line above every strip after the first, overlay guides break at strips.
- Open: Last 12 cycles kept; the user checks with the business whether On target / Completed covers it.
- Open: a larger hero value (104 px) needs a 150 px top row; it only fits by dropping the legend or one row.

## Shift (Fast Cycles) (round 4.2 plan, 2026-12-16, user decisions)
- Reverses round 4.1's hero: the shift total "On target / Completed" is REMOVED. A shift can run several products, so a shift wide summary of cycles on target makes no sense; it matters per machine (the row cells). The key question stays "Is each asset keeping its cycles within target this shift?".
- Top row: three equal cards, Shift units (with start), OEE (with target), Problems (types), value with its label to the right on one line. OEE keeps three states (red below, neutral at, restrained positive above: success value color, no icon).
- Current cycle: text only, ONE time (left or overrun), 460 px column with the thick divider, "Rejected cycle (scrap)" and "No product assigned" on one line. Same proportions in Run (Fast Cycles).
- Density: with 6 assets in 2 groups the On target / Completed badge uses the compact MetricCell size (clear margin to the row edges); few rows keep the Run size.
- Guide update block (NOT applied to the guide or the Doc): Shift (Fast Cycles) "Must show" drops the shift total On target / Completed; it keeps Shift units with start, OEE or OAE with target, Problem types, the average cycle against target per product (strip) and per asset: state, product, On target / Completed, Last 12 cycles, Current cycle (time left or overrun).

## Shift (Fast Cycles) (round 4.2c, 2026-12-16, user decisions)
- Base scenarios show 5 asset rows (3 on the first product, 2 on the second); the 6 asset case moves to the story "Many assets (6, compact)". In the Negative the five rows are: pecan Kettle 1 (within), Kettle 2 (past grace), Kettle 3 (clipped 12m 40s), granola Kettle 4 (rejected) and Kettle 5 (no product, last, no strip); the granola "within" kettle was dropped to keep the no product row.
- The On target / Completed badge keeps the Run size in the base scenarios; the compact size applies only above 7 rows plus strips.
- Product strip height 56 to 72 px (name and code not cramped; the long granola name stays on one line).

## Run and Shift (Fast Cycles) (Run round 5.9, Shift round 4.3, 2026-12-16, business decision after Chief feedback)
- Decision: the per asset "On target / Completed" cell is removed from both slides and replaced by the asset's OEE (OAE per company setting) against the target. Source: `docs/agent/source-notes/oee-per-asset.md`. Whole percent, three states (below target red with octagon, at target neutral, above target positive with check), no amber, dash when the asset has no finished cycle. The state is judged on rounded values (the Shift top OEE card now also reads whole, "82%").
- Target shown once: Run in the run card ("Target cycle 3m 30s - Target OEE 60%"); Shift uses the top OEE card target for every asset (tentative).
- Removed: the 80 / 50 / 5 provisional rules and the withinCount / finishedCount fields. Kept: the compact badge density (the Many assets story still needs it).
- Columns (both slides): Asset the rest, OEE 220, Last 12 cycles 520 (was 360 + 400), Current cycle 460.
- Guide update block (NOT applied to the guide or the Doc): "Must show" per asset = state, OEE (OAE) against the target with its status, last 12 cycles, current cycle (time left or overrun). Run also shows the OEE target once in the run card.
- Open for the business: (1) Shift with several products: the shift target is a weighted average and may differ per asset; show one shift target (as now) or ask the server for the target per asset. (2) The TV reads the OEE number even when the company uses OAE (label bug to fix when building). (3) Rounding (72.5 shows 72 or 73) and which target counts (plain or with the company offset). (4) 0 vs dash: an asset with no finished cycle is sent as 0, so a real 0 cannot be told apart; the design shows a dash for "no finished cycle" only if the server can tell them apart. (5) Four level status (star, green, amber, red) per asset: not shown; two levels only (below target red, at or above target success), as the server's rule green at or above target.

## Run and Shift (Fast Cycles) (Run round 5.10, Shift round 4.4, 2026-12-16, user feedback on the published slides)
- Decision: OEE per asset has TWO states plus a dash. Below target (rounded values) negative with the octagon; at or above target success with the check (server rule: green at or above target; Cycles and Run rule: meeting the target is success). No neutral, no amber. Only the dash (no finished cycle, no data) has no icon. Open question 3 of the previous section now reads: two levels only, at or above is success. Note: many assets on target show many green checks (INFO-08, "values on target stay quiet"); not softened, to review with the user if the room looks too green.
- Run: the OEE target moves to the OEE column header ("OEE" plus muted "Target 60%", one line); the run card is back to one line (name, progress 320 px, Avg. cycle, Target). Shift keeps its target in the top OEE card (provisional; the column header says OEE only).
- Shift: Positive, Negative and Many assets only show assets of a product. A machine with no product cannot belong to a product group (its cycles have no target), so unassigned machines go to a final neutral "No product" section (name only strip, 4 px separator): shown in the case story "Assets without a product".
- Shift: the badge and row sizes are identical in Positive and Negative (5 rows, 2 strips); compact only above 7 rows plus strips.
- Shift top row hierarchy by ORDER only: OEE primary (first), Shift units secondary, Problems tertiary. The three cards keep equal width, height, value size and weight.
- Guide update block (NOT applied to the guide or the Doc): Shift (Fast Cycles) "Must show" order (the order expresses the hierarchy, equal cards): OEE or OAE with target (primary), Shift units with start (secondary), Problem types (tertiary); per product the average cycle against target; per asset: state, OEE against the shift target with its status, last 12 cycles, current cycle (time left or overrun). Run: the OEE target is written once in the OEE column header.

## X-Bar R (round 4 plan, 2026-12-16)
- Replaces the round 3 plan. Plan in `src/slides/x-bar-r/XBarR.vue`.
- Key question changed from the guide ("Is this characteristic in control?") to "Is this characteristic in control right now, and if not, what happened?": the product judges only the latest sample, and an out of control answer needs the rule and the dots. Researcher's "stable and capable" not used: the product has no capability target, so "capable" would be an invented verdict. Cpk stays as support.
- Numbers (user delegated, then user approved): USL, LSL, UCL, LCL and Target become chart lines; facts Cpk, Cp and run average (third, for centering against Target, Gemini item 7), all neutral; Center, sigma of x-bar and spec standard dropped.
- Aligned with the SPC dashboard: rule words, octagon for limit rules and triangle for pattern only, line styles (control dashed, spec solid, Target dashed strong), Target instead of Center, spec labels pinned at the edge when off scale, latest dot emphasized, only the latest sample's rules flagged, legend row.
- Range chart: no limits drawn and none computed on the TV (the product has no range limits or range rules). The padding 0 of the first moving range is left out, not drawn as 0.
- Request to engineering (open): the server could send R-bar and UCL(R) for the range chart. The design does not depend on it.
- Earlier-run samples: the server checks rules over the product's last samples, so the status can name a rule whose points are not on screen. Designed: rule words plus the note "Includes samples from before this run" (Builder scenario). Open human question: should the TV status use only the current run's samples?
- Edited and deleted samples: not marked (user decision). Only valid active points are drawn.
- Cpk: neutral (user decision). Optional human question: a global standard such as 1.33?
- No samples in the current run: hero neutral "No samples yet"; the earlier run's status (product behavior) is not shown. Confirm.
- Open: current-run-only status (human); global Cpk standard (optional, human); R-bar and UCL(R) from the server (engineering).

## Operations (round 4 plan, 2026-12-16)
- Question: what are the units value (-390 EA) and the time next to the sunrise icon? Do Data sheets and Maintenance show counts?
- Options: units against plan for the run; units against plan for the shift. The sunrise time may be the shift start or the run ETA.
- Assumption used: units against plan for the run (signed, with status); the sunrise time is not shown, the ETA is. Open items are counted and listed by time open; breakdowns are negative, a lone data sheet is a warning.
- Where it shows: `src/slides/operations/`
- Answered by the source note (December 2026): -390 EA is units ahead or behind the run schedule (output minus min(planned quantity, planned rate x target % x theoretical minutes)); the sunrise time is the shift start; Data sheets and Maintenance show counts above 0. The product has no item lists, so the round 1 and 2 list by time open is dropped: the plan shows three counts.
- Question: the KB says breakdowns need Reliability and data sheets need Compliance, but the code has no switch (panels always there). Should the slide hide them when the module is off, and which module does Maintenance belong to?
- Assumption used: guide intent kept. Reliability off: the band ignores breakdowns. Compliance off: the data sheets row is left out. Maintenance always shown.
- Question: severity of the counts. The product turns every count above 0 solid red and pulsing.
- Assumption used: counts above 0 are warning (work waiting for a person); negative is kept for a breakdown waiting for response or with no response; an accepted breakdown is warning. Exactly on schedule is neutral "On schedule" (the product shows a red "-0").
- Difference logged: the breakdown is shown in the Status band, not as the product's full screen takeover; the countdown overlay and the status page background are out of scope (shared slideshow overlays).

### Operations, round 4 (2026-12-16, replaces the round 3 assumptions above where they differ)
- Key question changed (Planner): from "What needs attention on this line right now?" to "What is waiting for someone to act on at this line, and is the run on schedule?". Why: the slide has no breakdown data (only a takeover), "attention" was read as breakdowns; what it holds is work waiting for a person plus the run's standing. Guide update block sent to the user for approval.
- User decisions (final): per minute count chart removed (Counts shows it); shift OEE keeps the four levels with icon and word (star `star` positive "Above stretch target", green `check_circle` "On target", amber `warning` "Below target", red `dangerous` "Below minimum"); Data sheets hidden without Compliance, Maintenance hidden without Reliability.
- PROVISIONAL: the Compliance and Reliability gating. The TV code and the count queries have no module check; the TV API does not send module flags. The design hides the rows; the server must send the flags (or omit the counts). Confirm with engineering.
- Exception logged: four OEE levels here vs two states per asset in Run (Fast Cycles). The shift victory status reaches the TV; per asset it does not. Star uses status/positive/content plus the star shape and word, no new color token.
- Breakdown in the band (round 3) dropped: breakdowns are only a takeover in the product and the user did not ask for them on the slide.
- Open question (user): the breakdown call and countdown clock full screen takeovers. Assumption used: out of scope for this slide design (no element on the slide). Options: keep them as shared slideshow overlays designed later / bring the breakdown call into the slide. Recommendation: shared overlays later, they cover every slide in the product.
- Open question (business): the OEE level can be judged on OAE while the number shown is OEE (target set as OAE). Assumption used: label "Shift OEE" as the product.
- Difference logged: target rate 0 or missing shows "No target rate" (the product shows every unit as ahead in green and a time left of 0h 0m).
