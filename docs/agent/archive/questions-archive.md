# Open questions, archive

Earlier rounds moved out of `docs/agent/questions.md` on December 15, 2026. Only the latest entry of each slide stays in the main file. Nothing was edited. For current questions read `docs/agent/questions.md`.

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

## Pareto (rounds 1 to 3)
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

## Pareto (round 4 plan, 2026-12-16)
- Key question changed from the guide: "What cost this line the most output this shift?" (Researcher's proposal kept). Reason: the product ranks and sizes bars by potential units lost, not time lost; Speed loss has no time; the TV always reads the current shift. Guide update block given to the user for approval.
- Shift or run: the TV always shows the current shift (server `findCurrentShift`, no option). The Shift / Run toggle in the user's capture is the platform's interactive Problems panel. Question: does the business want a run option on the TV? Options: keep shift / add a configurable run window (new research: other endpoint) / follow the slideshow's run or shift setting if one exists. Assumption used: shift.
- Money impact: the TV decodes cost fields but never shows them; their meaning, currency and empty cases are not researched. Question: show Impact? Options: not now / ask the Researcher to confirm the cost fields, then add an Impact column. Assumption used: not shown, nothing invented.
- Planned and OEE: the note shows planned stops are counted in the bars and totals, and that the expected output behind Speed loss already leaves planned (non-Performance) stops out. That is consistent with planned stops not counting against OEE, but the OEE formula was not read. Assumption used: the asterisk only marks "planned"; the row stays in the ranking as in the product. Open: confirm with the Researcher if the user wants planned stops out of the ranking.
- Machine sections: question. Options: one location list for every line type (machine already in each row name) / location list plus a second page of compact machine cards / today's layout per line type. Assumption used: one location list for every line type (the location list exists on every type: the slide is skipped when it is empty). Sections cannot scroll on a TV (A11Y-15).
- Problem type colors: reuses the platform symbology already approved in Discrete station (marker color = type, asterisk = planned, circle = unplanned, same token map). Bars stay neutral. This reverses round 3's "type as a word on each row". Unallocated uses text/primary, not orange (orange is too close to Performance amber).
- Units lost (scrap) not shown as its own number: it is already inside output lost.
- Form: one table like Fast Cycles (Problem, Output lost bar + value, Time lost), name outside the bar so the bar is true. New component: Bar cell.
