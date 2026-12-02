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

## Hourly OEE, Hourly counts, Units/man hour (round 1)
- Question: should the hero be the shift value (OEE, total count, average rate) or the number of hours on target?
- Options: shift value as hero with the hourly chart below; hours on target as hero.
- Assumption used: shift value as hero with the Status band; hours on target and the current hour as neutral support tiles. The key question "Which hours met the target?" is answered by the chart and the support tile.
- Where it shows: `src/slides/_shared/HourlyMetric.vue`
- Question: what does the shift gap compare against (target times finished hours, or the pace to date)?
- Assumption used: the mock passes the gap directly (`shiftGap`); OEE in points, counts in units, rates in units per man hour.

## KPI tile, large and Stat tile (all slides)
- Question: product names are never cut (INFO-23), but the tile subtitle is one line with an ellipsis. Run throughput cuts long product names today.
- Options: let the subtitle wrap to two lines (the 380 px tile has no room without shrinking the value); move the product name to a card where it can wrap; allow the ellipsis only in the tile.
- Assumption used: new slides put the full product name where it can wrap (progress bar label, table cell) and keep the tile subtitle short (SKU, shift, start time). Run throughput is unchanged.
- Where it shows: Run speed, Run dashboard, Up/Down stream.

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

## Pareto
- Question: with sub-locations, show only the top groups or all of them? And should the slide have a primary status when losses have no target?
- Options: one list of the top 7 for the location; one page per sub-location; a status against a loss budget.
- Assumption used: one list of the top 7 problems by time lost for the location, with "N more not shown". No status anywhere (INFO-03: no target, stays neutral). Problem type is a text label, not a color.
- Where it shows: `src/slides/pareto/`

## Discrete location
- Question: what does the OEE change (for example +13.2%) compare against, and is there a quality target?
- Options: previous shift; same shift last week; OEE target.
- Assumption used: the change is dropped; OEE shows its status against the OEE target. Quality has no target, so it stays neutral.
- Where it shows: `src/slides/discrete-location/`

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

## X-Bar R
- Question: which statistics are needed, what Cpk target applies, and should USL and LSL be drawn?
- Options: Cp and Cpk only; add Pp and Ppk; draw spec lines on the X-bar chart.
- Assumption used: Cp (neutral) and Cpk (status against 1.33). Spec limits as text in the chart header; UCL, center and LCL are drawn. "In control" means no point outside the control limits (Western Electric rules not applied).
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
