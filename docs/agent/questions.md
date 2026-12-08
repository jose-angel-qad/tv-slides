# Open questions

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

## Hourly OEE (round 2)
- Question: should the slide show the shift OEE as one large number (design guide Claude idea)?
- Options: shift OEE as hero above the chart (round 1); chart only, with the count of hours on target as its title.
- Assumption used: chart only. Shift OEE answers "how is the shift going", not "which hours met the target", and is already on the Shift dashboard. Easy to add back as a single number next to the count if plants ask for it.
- Where it shows: `src/slides/hourly-oee/HourlyOee.vue`
- Question: should future hours of the shift show as empty slots?
- Assumption used: yes, like the current product, so viewers see how much of the shift is left. A reviewer flagged the empty slot as dead space; drop it if the shift span is not useful.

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

## Hourly OEE, Hourly counts, Units/man hour (round 1)
- Question: should the hero be the shift value (OEE, total count, average rate) or the number of hours on target?
- Options: shift value as hero with the hourly chart below; hours on target as hero.
- Assumption used: shift value as hero with the Status band; hours on target and the current hour as neutral support tiles. The key question "Which hours met the target?" is answered by the chart and the support tile.
- Where it shows: `src/slides/_shared/HourlyMetric.vue`
- Question: what does the shift gap compare against (target times finished hours, or the pace to date)?
- Assumption used: the mock passes the gap directly (`shiftGap`); OEE in points, counts in units, rates in units per man hour.

## Hourly counts (round 3 plan)
- Decision (code versus guide): today the bar color follows the hour's OEE status (green, amber, red). The plan colors by count against the hour's own target (outCount >= offsetTargetQuantity), which agrees with today's green; amber versus red (minimum target, not drawn) is dropped because it does not answer "met the target?". Confirm with the user.
- Decision: the target line is stepped per hour (planned stops and partial hours change it), so the Hourly bar chart needs an optional per-hour target. Same need for Units/man hour.

## KPI tile, large and Stat tile (all slides)
- Question: product names are never cut (INFO-23), but the tile subtitle is one line with an ellipsis. Run throughput cuts long product names today.
- Options: let the subtitle wrap to two lines (the 380 px tile has no room without shrinking the value); move the product name to a card where it can wrap; allow the ellipsis only in the tile.
- Assumption used: new slides put the full product name where it can wrap (progress bar label, table cell) and keep the tile subtitle short (SKU, shift, start time). Run throughput is unchanged.
- Where it shows: Run speed, Run dashboard, Up/Down stream.

## Counts (round 3 plan)
- Settled by the code (source note): the axis is units per minute in the location unit, one point per minute; the target is each run's planned rate (stepped per run), not the pace. The round 1 and round 2 assumptions (units per hour, 10-minute samples) are replaced.
- Decision: label the target "Planned rate", never "Target" or "Pace" (Run speed's pace is planned rate x target percent).
- Decision (our rule, not the product's; confirm with the user): stop = 2 or more consecutive minutes at 0; slowdown = 5 or more consecutive minutes above 0 and below 80% of the planned rate. Single-minute drops stay unmarked.
- Changed after review round 1: a current rate is added as the one answer value (average of the last 5 full minutes against the planned rate, primary status; 0 and negative when stopped now). Stop rule changed to 1 or more minutes at 0 (every drop is marked; labels only from 3 minutes or on an open stop). Confirm with the user.
- Open: zero minutes during planned breaks read as stops; the counts data cannot tell them apart. Options: accept and label "Stop"; label zero periods "No counts"; fetch planned downtime (new data).
- Open: on dual-sensor lines the slide plots the IN sensor, while Hourly counts plots OUT. The TV payload does not carry the location's sensor mode, so the title cannot say "in" only when it applies. Assumption used: generic title "<Unit> per minute".
- Open: no shift running. Today the product shows an empty chart for the full slide time; the other slides of the group are skipped. Recommendation: skip, like the others.

## Counts (round 2)
- Question: what counts as a slowdown?
- Assumption used: running below 80% of the target rate for at least one 10-minute sample. Stops are samples at 0.
- Question: should the current rate show as a number (guide idea)?
- Assumption used: no; the line ends at now and a stopped line shows the Stopped badge.

## Counts
- Question: what unit does the vertical axis use, and is there a target rate?
- Options: units per hour; units per minute; percent of target speed.
- Assumption used: units per hour, sampled every 10 minutes, with a target rate line. Stops show as drops to zero.
- Where it shows: `src/slides/counts/`
- Redesign planning (Dec 3), still open: no source names the unit. KB image: axis 0 to 100, flat target line at 100, rate just under it. Line 1 captures: axis 0 to 8, stepped target line (8, then about 7.6, then about 7.4), so the target changes during the shift and is not a percent. Values near 8 fit units per minute (about 480 per hour) or units per sample interval. A target rate exists in every capture. Plan blocked until the unit and the sample interval are confirmed.

## Pareto
- Question: with sub-locations, show only the top groups or all of them? And should the slide have a primary status when losses have no target?
- Options: one list of the top 7 for the location; one page per sub-location; a status against a loss budget.
- Assumption used: one list of the top 7 problems by time lost for the location, with "N more not shown". No status anywhere (INFO-03: no target, stays neutral). Problem type is a text label, not a color.
- Where it shows: `src/slides/pareto/`
- Redesign (Dec 3), planner blocked on: (1) the guide says "sorted by time lost", but every capture ranks and sizes bars by units lost, and Speed loss rows have units but no time ("-"); which measure ranks the list? (2) the guide note "use the same legends as productivity" names a legend that no repo source defines; which one is it?
- Redesign plan (Dec 4), after the code research (`docs/agent/source-notes/pareto.md`). Decided in the plan, open for the user to overturn:
  - Ranking: by potential units lost ("output lost"), as the product does, not by time lost as the guide says. Reason: it is the only measure that covers every problem (Speed loss has no time, quality losses have little), so it answers "what is costing this line the most". Time lost stays on each row as text.
  - "Same legends as productivity": read as the same five types the guide and the product legend use (Performance, Quality, Availability, Unallocated, Planned). Shown as a direct text label on each row, not as colors plus a legend (INFO-14, A11Y-10). Open: if the note means the category colors of the Productivity report, the user must say so, since that breaks INFO-14.
  - Unallocated (No reason, Speed loss) stays neutral like every other row (INFO-03, no target). The product shows it red. Open: should Unallocated rows carry a warning, since the crew can act on them by entering a reason?
  - Asset sections (top 5 per asset): left out; the location list answers the question and they are not in Must show. Open: Cycle and Step locations have only asset sections in the product; the user must say what those locations show.

## Discrete location
- Question: what does the OEE change (for example +13.2%) compare against, and is there a quality target?
- Options: previous shift; same shift last week; OEE target.
- Assumption used: the change is dropped; OEE shows its status against the OEE target. Quality has no target, so it stays neutral.
- Where it shows: `src/slides/discrete-location/`

## Discrete location (round 3, from the source note)
- Answered by the code: the "+13.2%" is OEE minus the location OEE target, in percentage points (not a change over time). The redesign shows it as "13.3 pts above target" next to the target, never as a change.
- On pace: the data has no planned units and no hourly target for a step location. The round 2 "of plan" total and the hourly target line had no source and are removed. Pace is judged only by OEE (time earned by finished products over available time) against the location target, as the product does. Open: should a planned count or an hourly target be added for step locations?
- No OEE target set: the product reads "+0%" in green. The redesign shows the band neutral, "No OEE target set". Open: confirm.
- Unit caption: the product prints the count in the location unit with the reporting unit's name. The redesign uses one unit name; the data team should confirm which unit the count is in.
- Quality pie (data sheet results) dropped: it is a different measure from the Quality percent (rolled throughput yield) under the same title, and has no numbers. Open: does the plant need check results (pass, fail, missed) on this slide?
- Units per hour and cycle time use different windows (planned downtime included in one, not the other). Shown together as given; open for the data team.

## Discrete station (round 2)
- Question: the station state is the hero's Status band. Should it also show as a Run status badge (the badge rules list Discrete station)?
- Assumption used: no badge; the band is the primary feedback and a badge would repeat it.

## Discrete station
- Question: what period does the large steps value cover, and which station states exist besides Idle and Time left?
- Options: this shift; the current run; since the station last went idle.
- Assumption used: steps completed this shift (matches the hourly chart). States: working (time left, positive), idle (warning), over the step time target (negative). The state and timer are the hero.
- Where it shows: `src/slides/discrete-station/`

## Line balance
- Question: are the triangle numbers WIP, and what WIP count makes a bottleneck?
- Options: a fixed WIP limit per location; the largest WIP is always the bottleneck; a WIP limit per step.
- Assumption used: the numbers are WIP between steps; one WIP limit per location (mock 20). Below it the slide says work is flowing.
- Where it shows: `src/slides/line-balance/`
- Redesign plan (Dec 3): blocked. Every capture and the KB image show one triangle per step, including one after the last step (after Finish, after Pack), so "WIP between steps" in the guide does not match the data. Open: is the number the WIP at that step (started, not finished) or units finished there and waiting for the next step (the last one would be finished goods)? Also open: the period of the steps completed count (shift or run). The WIP limit is not needed for the plan: the guide asks only for the step with the most WIP.
- Redesign plan (Dec 4, from the source note): unblocked. The number is units that finished the step and have not started the next one, so there is one per step, including after the last step; completed counts cover the current shift.
- Rule to confirm: "where work piles up" = the step with the most units waiting after it (the queue after the last step counts too). Ties highlight every tied queue. The slide never says "bottleneck"; the product has no bottleneck logic.
- Rule to confirm: queue status comes only from the location's WIP safe range (lowerWIPWarning, upperWIPWarning, exclusive bounds): outside = negative with icon, otherwise neutral. Should a queue below the lower bound (next step starved) be a warning instead of negative? The product shows both as red.
- Open: should the queue after the last listed step count for "most waiting"? It is finished at the last listed step but the product is still in progress. Assumption used: yes, shown like the others.

## Cycles (round 2)
- Question: asset states (Active, Inactive, Overrun, Rejected, No product) are not run states. How should they map onto the Run status badge?
- Assumption used: Active as Running labeled "Active", Inactive as Inactive, Rejected as Breakdown style labeled "Rejected", No product as Inactive style labeled "No product". Overrun is a timing result on the Metric cell.
- Question: reviewers asked for a larger row hero value; the pilot rule says hierarchy comes from the container and rows keep one type scale. Kept the rule.

## Cycles
- Question: what is the difference between active and total cycle time, and what does Rejected mean?
- Options: active = time the asset runs, total = including load and unload; Rejected = the batch failed a check.
- Assumption used: show only the active average cycle. Rejected is a warning (needs attention but not late); overrun is negative. Each asset has its own planned cycle; the mock uses one shared value.
- Where it shows: `src/slides/cycles/`

## Run (Fast cycles), Shift (Fast cycles)
- Question: what do the colored dashes under each bar, the green count badge and "Avg. to target" mean? Should shift units be whole numbers?
- Options: show them with labels once defined; drop them.
- Assumption used: dropped. Each asset shows its current (last finished) cycle against the target line; average cycle against target is the KPI. Shift units are whole numbers (INFO-22).
- Where it shows: `src/slides/run-fast-cycles/`, `src/slides/shift-fast-cycles/`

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

## Cycles (round 3 plan)
- Decision: "on time" per asset uses one target, active time against the active target (the product's Remaining). The total target shows only as a warning line when the total time passes it. The run averages are labeled as averages of finished cycles of the run, neutral. "Avg. to target" is not shown (Fast Cycles slides only).
- Question: asset states are not run states. Plan extends the Run status badge with asset cycle states: Active neutral (play_arrow), Rejected warning (delete), No product neutral (block), Inactive as is. Active is neutral so a row never carries two positive icons. Confirm.
- Question: many assets or two current runs can exceed one page. The product has no paging (rows run off screen). Rule needed: paging, or a smaller row minimum.
- Where it shows: `src/slides/cycles/`

## Discrete station (round 3 plan)
- Decision (data change): the hourly bars count unique steps by the hour of their final completion, so they add up to the steps completed fact. Today they count history rows, so a paused and resumed step counts more than once. Needs the same rule on the server or app side. Confirm.
- Decision: average step time is compared to the average target (today shown side by side only). Over target shows the negative icon; at or under stays neutral. Caveat: the average includes the step's running time at other stations (server sums all stations), so a shared step can look slow at this station. Product question: should the station average use only this station's time?
- Gap: quality yield and reworked are placeholders for a station (always "-" and "0 reworked"). Plan keeps the fact with optional values and shows "-" with "Not tracked" when absent. Question for the product team: is there a station level yield, or should the fact be dropped?
- Decision: idle is warning, not red (keeps the round 2 assumption): idle can mean waiting for work. Confirm.
- Decision: overrun timer always counts up ("Over step time by"), also with the pauseSteps flag where the product freezes it at 00:00.
- Decision: top problems shows 3 rows (product shows 5) to keep room for the hero and chart.
- Where it shows: `src/slides/discrete-station/DiscreteStation.vue`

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

## Cycles (round 4 plan, user wireframe B3)
- Source: docs/agent/wireframes/cycles-brief.md and cycles-b3.webp. Base state only. Plan in `src/slides/cycles/Cycles.vue`.
- Data check: lot code (`lotCode`), active time, total time, both targets, status periods and cycle result all exist. Run averages are averages of the FINISHED cycles of this run (total subtracts planned slowdown), not "historical"; showing them over the target ("13m / 15m") is new (the product shows the average alone). Targets are per cycle (product and unit of measure); the plan shows one target pair per run. Question: can cycles of one run carry different targets (unit of measure)? If yes, the shared lines and header targets need a rule.
- Supersedes round 3: "on time" is judged on both clocks (active against active target, total against total target), not on the active target alone.
- Deviation to approve: Status column uses RunStatusBadge as a new `plain` variant (icon + text, no pill), since system-rules say the pill everywhere.
- Deviation to approve: Active icon in data/neutral (our neutral data blue, not a status color), label text/primary. Inactive uses a new asset state with pause_circle (not the line's do_not_disturb_on, too close to No product's block). Rejected becomes negative with cancel (X in circle), replacing the round 3 warning/delete assumption, per the brief.
- Deviation to approve: late line icon is the negative octagon (StatusIcon), not the wireframe's red triangle (triangle = warning shape, A11Y-10).
- Deviation to approve: Total bar is a text/secondary hatch with the shared hatch geometry (a second, gray data mark; INFO-14 asks for one data color plus status). Hatch means "in progress" elsewhere; on this slide it means Total time, so the run progress bar here is not hatched and the Rejected cell gets no hatch.
- Deviation to approve: Total target line is solid text/secondary (new mark) next to the dashed active target line; documented in chartGeometry.
- Deviation to approve: Inactive row with 0 active time shows "0m", not "--" (zero is data, INFO-20). Time columns right aligned (numbers rule), not centered. Progress text "8 of 50 lots" (shared format), not "8 / 50 lots". Legend label "Over target" instead of "Exceed target".
- Recommendation (kept as brief in the first pass): the Total time end label on the chart repeats Col 5. Subtraction rule suggests dropping the chart label (Col 5 is the precise reading). Same for the "Inactive" line under Total time, which repeats the Status column.
- Recommendation (kept as brief): targets appear three times (summary "/ 15m", column headers "Target 15m", chart line labels). Line labels are required (INFO-16). Suggest dropping "/ 15m" and "/ 20m" from the summary averages, keeping status on them only when over target.
- Late rule: strictly greater than target in whole minutes (the product's ring turns red at 100%).
- Where it shows: `src/slides/cycles/`

## Cycles (round 4, reviewer round 1, coordinator notes 2026-12-08)

Review findings not applied because they change the user's wireframe (B3) and need the user's decision:
1. Remaining time for on-time assets (guide must show: "remaining time or overrun per asset"). The wireframe shows only "+Xm late" on late rows; on-time rows show the elapsed time and the bar position against the target line. Option: a neutral "Xm left" second line under the time on on-time rows. Not applied.
2. Repeated numbers: the Total time number at the end of the bar repeats the Total time column; the Active column repeats the blue bar length; "Inactive" appears in the Status column and under Total time on the Inactive row; "Rejected cycle (scrap)" repeats the status. Reviewer suggests dropping the Total time column, or the repeated word. Kept as in the wireframe.
3. Status column shows "Active" on most rows and carries little information. Reviewer suggests showing it only when not Active. Kept as in the wireframe.
4. Tick labels "Active 15m" and "Total 20m" are 28 px text/secondary, the system minimum; reviewer suggests text/primary for these two labels. Not applied.
5. The thin waiting-time hatch on rows with little waiting reads as a bar edge. Accepted: a minimum width would not be honest.

## Cycles (round 5 plan, user review of round 4 build, 2026-12-08)
- Plan: "Round 5" block at the top of `src/slides/cycles/Cycles.vue`.
- Applied (user): right columns show time to target ("4m left" neutral, octagon + "2m overrun" red), words instead of "-"/"+" signs; one-line headers "Active target 15m" / "Total target 20m" with a line-style key; Status column removed, state under the asset name with the lot; averages without "/ target", red only over their own target; term "Overrun" everywhere; one table (new DataTable, LocationTable unchanged); target lines and excess zone continuous through the whole table.
- Decision: chart line labels ("15m", "20m") dropped; the target value sits once in the column header with the line's dash style as key. INFO-16 asks for the value on the line; flag if the user wants it back on the line.
- Decision: Rejected and No product rows write their state once, in the chart cell band; line 2 under the name shows only the lot; time cells empty.
- Rule conflict for the user: the band uses status subtle + subtle-border + content, not fill + on-fill. fill is reserved for the main KPI's Status band (CLAUDE.md). Confirm, or approve fill for these rows as an exception.
- Decision to confirm: No product changes from neutral to warning (needs someone to assign a product; not a loss). Rejected stays negative (scrap).
- Handoff: more than 6 assets.

User decisions, 2026-12-08 (Cycles round 5): approved (1) soft tint, border and content tokens for the Rejected and No product bands (no fill exception), (2) target values only in the column headers with a line key (no labels on the lines), (3) No product as warning.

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
