<script setup lang="ts">
import DocPage from './DocPage.vue'
</script>

<template>
  <DocPage title="Changelog" lead="Changes to Redzone TV foundations and components.">
    <h2>December 16, 2026: X-Bar R round 4 (first pass)</h2>
    <ul>
      <li>X-Bar R rebuilt from the round 4 plan: hero with the control status and the failed rule in the Status band, "Average per sample" with UCL, LCL, Target and the spec limits as labeled lines, "Range per sample" on the same time axis, Cpk, Cp and the run average, and a legend row under the cards.</li>
      <li>Line chart: new reference line <code>variant: 'spec'</code> (solid, pinned at the edge when off scale), <code>inlineLabels</code>, <code>markLatest</code>, <code>flagIndexes</code>, <code>yTicks</code> and points with a null value (<code>GapPoint</code>). Defaults unchanged. Chart legend item: new types <code>spec</code> and <code>target-strong</code>. New story: Line chart, control chart.</li>
    </ul>
    <h2>December 16, 2026: Operations round 4 (first pass)</h2>
    <ul>
      <li>Operations rebuilt from the round 4 plan: the shared run card on top (product, progress, time left), the "Waiting for action" card (Status band and three counts) and two Stat tiles, Run schedule and Shift OEE (four levels with icon and word). The per minute chart is removed.</li>
      <li>Attention count card: new <code>title</code>, <code>band</code> (Status band on top), row <code>icon</code> (identity), "None" for 0 and three fixed row slots. Cycle run card: new <code>fact</code> (generic right group, for example "Time left 7h 5m" or "Run complete"). Status line: new <code>icon</code> override, and Stat tile: new <code>statusIcon</code> (star level only). Icon: <code>flag</code>, <code>assignment</code>, <code>build</code>, <code>star_fill</code> added. Defaults unchanged.</li>
    </ul>
    <h2>December 16, 2026: one container header</h2>
    <ul>
      <li>Foundations: new size <code>font/size/md-plus</code> (<code>--rz-tv-font-size-md-plus</code>, 36 px), used only by the Chart card title role (<code>chart-title</code>, Geist SemiBold, line height 40, tracking -1%). Container titles no longer match the 44 px slide title, so the two do not compete. The scale now has 6 sizes.</li>
      <li>Chart card: the <code>large</code> prop (44 px title) is removed and every container title uses 36 px; the title and the actions slot always share one text baseline (the <code>baseline</code> prop is removed). Counts, Hourly counts, Hourly OEE, Units per man hour and Line balance no longer pass them.</li>
      <li>Actions slot: one line of summary at most, the value in <code>text/primary</code> (card title role) and the rest in <code>text/secondary</code> (body). Counts and Line balance drop their two line column; Hourly counts, Hourly OEE and Units per man hour set the count in primary ("6 of 10 hours on target"); Leaderboard's points key follows the same pattern.</li>
      <li>Legends always sit in a row under the card, outside it, with the Chart legend item. Shift throughput, Run throughput and Discrete station (Top problems) moved theirs out of the card. Run throughput's template (T3 Hero + support) now stacks the chart card and an optional legend row; the sheet's bottom padding is 24 like Pareto, Run and Shift (Fast Cycles).</li>
    </ul>
    <h2>December 16, 2026: Pareto round 4.2</h2>
    <ul>
      <li>Pareto: the type after each name is the tablet's short word (Avl, Perf, Qual, Unalloc); the legend keeps the full words. Output and time sit in aligned columns at the right edge of the Output lost cell (tabular figures), no longer at the end of each bar.</li>
      <li>Bar cell: <code>valueText</code>, <code>extra</code> and <code>roomChars</code> are replaced by <code>number</code>, <code>unit</code>, <code>time</code>, <code>numberChars</code>, <code>unitChars</code> and <code>timeChars</code> (fixed figure columns).</li>
    </ul>
    <h2>December 16, 2026: Pareto round 4.1</h2>
    <ul>
      <li>Pareto: no column header, one label at the end of each bar with output and time ("380 cases · 27m"), the problems not shown folded into a last muted row, the legend under the card (Color and Shape groups, one divider) and the problem type written after each name (not color alone). Empty state uses the Empty state message with <code>check_circle</code>.</li>
      <li>Bar cell: new <code>extra</code> (time, text/secondary), <code>muted</code> and <code>roomChars</code> (room kept for the longest label). Chart legend item: new types <code>category</code> (square in <code>swatchColor</code>) and <code>marker</code> (Problem marker, <code>shape</code>). Data table: new <code>header</code> prop (false removes the header row; default unchanged). Icon: <code>check_circle</code> (outlined) added.</li>
    </ul>
    <h2>December 16, 2026: Pareto round 4 (first pass)</h2>
    <ul>
      <li>New: Bar cell (Data viz), one 32 px neutral bar with its value at the end, on a shared scale, for a table cell. Pareto is rebuilt as one Data table inside a Chart card: Problem (marker, count, name), Output lost (Bar cell, the row hero) and Time lost, with the legend under the title and the total in the card header.</li>
    </ul>
    <h2>December 16, 2026: OEE per asset (Run round 5.9, Shift round 4.3)</h2>
    <ul>
      <li>Metric cell: <code>fixed</code> prop, a fixed 176 px width left aligned in its column (icon plus a three digit value with the percent sign, "120%"), so a short value does not leave a wide empty badge. Run and Shift (Fast Cycles) use it for the per asset OEE in a 288 px column; the dash cell has the same width.</li>
      <li>Run and Shift (Fast Cycles): the "On target / Completed" column is replaced by the asset's OEE (OAE per company setting) as a whole percent in the Metric cell: below target red with the octagon, at or above target success with the check (two levels, judged on the rounded values), a dash without icon when there is no finished cycle. Last 12 cycles is 470 px wide. Cycle history cells: <code>fill</code> prop (the 12 cells share the width of their column, wider cells). Run shows the OEE target once, muted, in the OEE column header ("OEE Target 60%"); the Cycle run card is unchanged. Shift's top OEE card reads a whole percent.</li>
      <li>Shift (Fast Cycles): the top row order is OEE (primary), Shift units, Problems (tertiary), three equal cards; the order carries the hierarchy. The "Assets without a product" case story shows the final neutral "No product" section; Positive, Negative and Many assets only have assets of a product.</li>
    </ul>
    <h2>December 16, 2026: reviewer fixes (Shift and Run)</h2>
    <ul>
      <li>Current cycle text: "No cycle running" gets a neutral pause icon; the Current cycle header aligns with the icon. Cycle run card: no <code>average</code> prop hides the Avg. cycle group (a strip with only a name). Shift: assets with no product sit in their own trailing "No product" group; paused assets show no running cycle.</li>
    </ul>
    <h2>December 16, 2026: simplified Current cycle (Run round 5.8, Shift round 4.2)</h2>
    <ul>
      <li>New: Current cycle text (one short text: time left or overrun with warning and negative icons, no second time; the column is 400 px). Run and Shift (Fast Cycles) use it instead of the bars, target line and zones; Run keeps the bars as the secondary option (<code>currentCycleView="bars"</code>, stories "Alternative with bars").</li>
      <li>Cycle time format of the Fast Cycles slides (<code>formatCycleTime</code>): "48s", "2m 12s", "3m 02s" (two digit seconds, so the width does not jump), "1h 05m". Cycles keeps its minute format ("38m", "1h 35m").</li>
    </ul>
    <h2>December 16, 2026: Shift (Fast Cycles) round 4.1</h2>
    <ul>
      <li>Shift (Fast Cycles) round 4.2: the shift total hero is removed (the top row is three equal Fact cards). Metric cell: <code>size="compact"</code> (denser badge for a tight table, chosen by the slide from its row count). Fact card: <code>compact</code> (small card, 32 px value, label to the right of the value); a positive fact shows the success check like the negative one shows its icon (same slot). The Current cycle column of Run and Shift is 460 px so "Rejected cycle (scrap)" fits on one line. Data table: group rows sit on the page background across every column, with a thick 4 px line above every group after the first, <code>groupMin</code> prop (56 px default, 72 px in Shift when there is room).</li>
    </ul>
    <h2>December 15, 2026: Shift (Fast Cycles) round 4 and one time style</h2>
    <ul>
      <li>Times carry their units in Cycles, Run (Fast Cycles) and Shift (Fast Cycles): "38m", "1h 35m", "3m 24s", "48s" (<code>formatCycleTime</code> in the shared cycle timing, <code>formatDuration</code> in Cycles). Cycle run card: <code>unitMinutes</code> removed (no lone "m" after the target), new <code>strip</code> form (frameless, for a Data table group row) and optional progress (<code>completed</code> and <code>planned</code>).</li>
      <li>Data table: group rows (<code>group: true</code>, slot <code>group</code>) with the sunken section and the layers split per group; <code>underlay</code> and <code>overlay</code> receive <code>group</code>.</li>
    </ul>
    <h2>December 15, 2026: Cycles consistency update (round 11)</h2>
    <ul>
      <li>Cycles: shared Cycle run card on top (whole minutes, one muted "m": "Avg. cycle 56 • Target 60 m"), asset state as one icon before the name, chart header "Current cycle", empty delta header (Target moves to the card), legend "Within target" and "Past grace period" (fill red). Inactive bars are solid (color = timing); an Inactive cycle within the target reads "left". No product is the flat gray line, not the amber band. The time and word of the delta are left aligned.</li>
      <li>Run status badge: new <code>variant="icon"</code> (32 px icon, label as aria-label) replaces <code>plain</code> and <code>compact</code>. Run states: <code>rejected</code> is negative (red, trash) everywhere; <code>scrap</code> and <code>unassigned</code> removed. Cycle bars: prop <code>inactive</code> removed. Chart legend item: type <code>inactive</code> removed.</li>
    </ul>

    <h2>December 15, 2026: Run (Fast Cycles) round 10</h2>
    <ul>
      <li>Tokens: new <code>color.surface.sunken</code> (Dark <code>#1A1B1F</code>, Light <code>#ECEEF1</code>) and <code>gradient/surface/subtle</code>. Changed: <code>status/negative/fill</code> is <code>#F26148</code> in both modes, <code>status/negative/on-fill</code> <code>#4A0E04</code>, <code>data/neutral</code> Light <code>#2E7BEA</code>.</li>
      <li>Cycle bars: chart marks use the fill tokens, props <code>elapsed</code> (any unit), <code>format</code>, <code>gutter</code> and <code>halo</code> (text outline in the surface behind). The label stays right of the bar. Cycle target guides: props <code>contained</code>, <code>gutter</code>, <code>axis</code>. <code>cycleTiming</code> moved to <code>slides/_shared</code> in seconds.</li>
      <li>New: Cycle run card, Cycle history cells. Metric cell: <code>tint</code>, <code>soft</code>, <code>reserveIcon</code>. Data table columns: <code>divider</code>, <code>sunken</code>, <code>flush</code>. Chart legend item: types <code>icon</code>, <code>skipped</code>, <code>past-grace</code>; <code>overrun</code> uses the warning fill.</li>
    </ul>

    <h2>December 11, 2026: Line Balance round 4</h2>
    <ul>
      <li>Step flow chart, round 3: tall <code>data/neutral</code> bars, the bottleneck is a negative bar (no badge), two quiet gridlines with numbers on the left, a 16 px gap between connectors and bars. Line Balance header: the alert label is the strong line, the thresholds the muted line.</li>
      <li>Step flow chart: rebuilt. Steps completed as quiet bars, WIP between stations in fixed-size nodes on one shared connector with High (negative octagon) and Low (warning triangle) alerts, and a station marker ("Bottleneck" or "Most WIP"). Props <code>steps</code>, <code>lowerWipWarning</code>, <code>upperWipWarning</code>; <code>safeRange</code>, <code>FlowStep</code>, <code>mostWaiting</code> and <code>outsideSafeRange</code> removed. New helpers <code>wipState</code>, <code>stationMarker</code>, <code>wipAlertSummary</code>. Line Balance: large title "Steps completed per station" with the alert rule (label and value) on the right, as in Counts.</li>
      <li>Step flow chart, round 2: WIP cards are the hero (KPI gradient, border, elevation, big number, vertically centered connector), bars quieter and shorter with gridlines behind, "Bottleneck" is a negative marker shown only for a High WIP ("Most WIP" removed). <code>stationMarker</code> returns <code>{ ids }</code>, <code>wipAlertSummary</code> returns <code>{ label, value }</code>.</li>
    </ul>

    <h2>December 9, 2026: Discrete station round 6</h2>
    <ul>
      <li>Discrete station: Steps completed and Quality share one Fact card (<code>detailBelow</code>); Quality reads "-" and "Not tracked" without a value. Top problems: neutral pills, a marker before the count (circle unplanned, asterisk planned, colored by type) and a compact legend. Bar list behind: the bar is neutral (<code>surface/raised</code>, <code>text/secondary</code> end edge) and takes an optional <code>marker</code>. New component Problem marker.</li>
    </ul>

    <h2>December 8, 2026: Discrete location and Discrete station, round 4</h2>
    <ul>
      <li>Discrete location: top row hero 1/2, OEE Stat tile 1/4 (value, "Above target 80%" footer), Fact card 1/4 (cycle time with its unit, quality); the Status band says only "On pace" or "Behind pace".</li>
      <li>Discrete station: timer with its unit ("2:44 min"), Average step time Stat tile with an Under or Over target footer, steps total in the chart header, Top problems as a compact list with the bar behind the name.</li>
      <li>Bar list: new <code>variant="behind"</code> and row <code>prefix</code>, <code>ariaLabel</code> (default variant unchanged). Fact card: new <code>detailBelow</code>. Top problems bars are never shorter than their text, with two contrast checks (label and count text on the pill). New helper <code>formatStepTime</code> ("m:ss min" under an hour, "h:mm h" from one hour).</li>
    </ul>

    <h2>December 8, 2026: Cycles round 10</h2>
    <ul>
      <li>Cycle bars: <code>inactive</code> keeps the hatch but takes the phase color (neutral within the target, warning past it, negative past the grace period). Cycles: an Inactive row past the target reads "Xm overrun" with the warning or negative icon; within the target it stays "Xm inactive". Step flow chart: re-exports the <code>FlowStep</code> type (fixes a type error in Line balance).</li>
    </ul>

    <h2>December 8, 2026: Cycles round 9</h2>
    <ul>
      <li>Cycles: the Active badge icon is green (<code>status/positive/content</code>, user decision). An Inactive asset gets a hatched bar and "Xm inactive" in the Target cell (tinted by phase from round 10). NoTarget story removed.</li>
      <li>Cycle bars: new prop <code>inactive</code>. Chart legend item: new type <code>inactive</code> (hatch swatch). Run status badge plain: the Active icon is positive content.</li>
    </ul>

    <h2>December 8, 2026: Cycles round 8 (business change)</h2>
    <ul>
      <li>Cycles: one bar per asset and one dashed target line (T). Blue within T, amber up to T + grace, red past it. Soft amber and red zones behind the bars, scale ends at (T + G) x 1.25. Columns Asset, chart, Target (icon, value, word). One "Avg. cycle" colored by the same thresholds. Lot code removed, product code after the product name.</li>
      <li>Cycle bars: one elapsed bar, props <code>elapsedMinutes</code>, <code>target</code>, <code>grace</code>; no hatch, no second bar. Cycle target guides: <code>part="zone"</code> and <code>"line"</code>. <code>cycleScaleMax(target, grace, values)</code> and soft band tints in <code>chartGeometry.ts</code>. Chart legend item: new type <code>overrun</code>, <code>total</code> removed.</li>
      <li>Asset state icons (Cycles): Active <code>play_arrow</code>, Inactive <code>pause</code>, Rejected <code>delete</code>, No product <code>block</code>. New icon <code>pause_fill</code>; <code>play_circle_fill</code>, <code>pause_circle_fill</code>, <code>cancel_fill</code> removed.</li>
    </ul>

    <h2>December 8, 2026: Cycles round 7</h2>
    <ul>
      <li>Cycles: lot codes in one column, Active badge icon is the filled circular play (<code>play_circle</code>), no icon in the overrun cells (the word in red carries it), target lines and excess zone skip the message rows, shorter excess zone (scale x 1.25).</li>
      <li>Data table: new <code>overlayBreaks</code> (row ids the layers skip). Footer brand bar: the decorative pattern layer, wider than the bar by design, now sits in its own clip box, so the footer no longer reports a 9 px horizontal overflow (looks the same).</li>
    </ul>

    <h2>December 8, 2026: Cycles round 5 (first pass)</h2>
    <ul>
      <li>Cycles: one Data table (new), time to target in the right columns ("4m left", "2m overrun"), one-line headers with the target and its line style, the asset state and lot under the name (no Status column), continuous target lines and excess zone through the whole table, message bands for Rejected and No product, averages without targets (red only when over), the term Overrun everywhere.</li>
      <li>Added Data table (Table): header and rows in one card with dividers, optional full-height layers (underlay and overlay) in one column. Location table unchanged.</li>
      <li>Cycle bars: no per-row lines or zone, new <code>message</code> band. Cycle bars axis replaced by Cycle target guides (<code>part="zone"</code> or <code>"lines"</code>), drawn once through the table. Run status badge plain: new <code>compact</code> (label always text/secondary, in the surrounding font). Cycle bars: the end label moves to the right of a target line instead of sitting on it. New asset state <code>unassigned</code> (No product, warning) for Cycles; <code>no-product</code> stays neutral for Fast Cycles.</li>
    </ul>

    <h2>December 8, 2026: Cycles round 4 (first pass, wireframe B3)</h2>
    <ul>
      <li>Cycles rebuilt from the user's wireframe: run summary bar (progress, averages against targets) and an asset table with a status column, Active and Total cycle bars on one shared scale with two target lines and an excess zone, and Active and Total time columns with "+Xm late".</li>
      <li>Added Cycle bars and Cycle bars axis (Data viz). Chart geometry: <code>hatchCss(color)</code> (the shared hatch with any color; <code>HATCH_CSS</code> unchanged), solid Total target line, <code>cycleScaleMax</code>.</li>
      <li>Run status badge: new <code>variant="plain"</code> (icon and label, no pill, no background or border; off by default; new story Run status badge, plain). New asset states <code>paused</code> (Inactive, pause_circle) and <code>scrap</code> (Rejected, negative, cancel); <code>rejected</code> keeps its warning look for the Fast Cycles slides. Chart legend item: new type <code>total</code>.</li>
    </ul>

    <h2>December 4, 2026: X-Bar R (first pass)</h2>
    <ul>
      <li>X-Bar R rebuilt around the control status of the latest sample (KPI tile with Status band, characteristic as title), Cpk and Cp in a Fact card, and X-bar and Range charts that share one time axis.</li>
      <li>Line chart: new <code>labelWidth</code> reserves the right label margin, so a chart without reference lines (Range) has the same plot width as the one above it. Without it the width is measured from the labels as before. Also new: <code>labelGap</code> (default 16) and <code>softBands</code> (default off), both used by X-Bar R.</li>
      <li>KPI tile: new <code>titleWrap</code>, the title wraps instead of being cut. Off by default.</li>
    </ul>

    <h2>December 4, 2026: Line Balance (first pass)</h2>
    <ul>
      <li>Line Balance rebuilt on the Step flow chart in a Chart card: the title names the largest queue ("Most waiting: 46 after Weld"), steps in process order with their completed count, one queue bar per step including the one after the last.</li>
      <li>Step flow chart: one queue per step (n, not n - 1), <code>safeRange</code> (optional exclusive <code>lower</code> and <code>upper</code>, dashed labeled lines) replaces <code>wipLimit</code>, status per queue (negative only outside the range), ties highlighted, <code>wipAfter</code> renamed <code>waiting</code>. New helpers in <code>stepFlow.ts</code>.</li>
    </ul>

    <h2>December 4, 2026: Cycles (first pass)</h2>
    <ul>
      <li>Cycles rebuilt on the Location table: one row per asset with the Metric cell (time left or overrun against the active target), a cycle bar with target mark and the state badge, under a run strip with progress and the finished cycle averages.</li>
      <li>Progress bar: new <code>target</code> (mark position, value may pass it) and <code>overrunStatus</code> (color of the segment past the mark). Without <code>target</code> it is unchanged. Shared by Cycles, Run and Shift (Fast Cycles). New story: Progress bar, target and overrun.</li>
      <li>Run status badge: new asset states Active (neutral), Rejected (warning) and No product (neutral), with <code>block</code> and <code>delete</code> filled icons.</li>
    </ul>

    <h2>December 4, 2026: Pareto (first pass)</h2>
    <ul>
      <li>Pareto rebuilt on Chart card and Bar list: top 7 problems ranked by output lost, with type, count and time on the detail line, totals over all problems and a "+N more" line.</li>
      <li>Bar list: new optional <code>lead</code> row flag (the answer row: card-title label, bar in text/primary). Off by default, existing lists unchanged.</li>
    </ul>

    <h2>December 4, 2026: Counts (pending approval)</h2>
    <ul>
      <li>Counts rebuilt on the Line chart in a Chart card: cases per minute across the shift, the planned rate as one dashed segment per run, and stops (2 or more minutes at 0) and slowdowns (5 or more minutes under 80% of the plan) marked as bands.</li>
      <li>Line chart: reference lines accept an optional range (<code>from</code>, <code>to</code> point index) and <code>startLabel</code>; an empty <code>label</code> skips the right-end caption. Default unchanged (full width, right-end label), so X-Bar R and other charts look the same. New story: Line chart, reference line per range.</li>
    </ul>

    <h2>December 4, 2026: Operations (pending approval)</h2>
    <ul>
      <li>Operations rebuilt as a work queue: a Status band that summarizes the queue or the breakdown call, an Attention count card (problems without a reason, data sheets open, maintenance checks open), a Fact card (units vs schedule, shift OEE, time left with the product) and the counts per minute against the planned rate.</li>
      <li>Added Attention count card (Card): two or three counts in one card, the count in the KPI primary value role. Above 0 warning icon and color; 0 neutral and muted.</li>
      <li>Fact card, <code>layout="list"</code>: the status icon now sits before the value on the same line (it used to stack above it).</li>
    </ul>

    <h2>December 4, 2026: Hourly OEE (pending approval)</h2>
    <ul>
      <li>Hourly OEE rebuilt on the Hourly bar chart in a Chart card: the title counts the finished hours on target, one dashed target that steps when the product changes, hours above 100% drawn up to 120%, the current hour hatched and neutral.</li>
      <li>Hourly bar chart: new optional <code>targets</code> (per-hour target, step line broken at null), <code>valueCap</code> (bar height cap, label keeps the real value) and <code>empty</code> on a point (no bar, no label). Above or below target uses the value as shown (one decimal). Existing charts render unchanged. New story: Hourly bar chart, per-hour target.</li>
    </ul>

    <h2>December 3, 2026: Run speed (pending approval)</h2>
    <ul>
      <li>Run speed redesigned around speed: the gauge on the left of the value in the hero, a Fact card (run average, planned rate with the on schedule rate, unplanned downtime) and a race track of the run against the schedule, with the time to finish, the start and the ETA to the right of the finish line, and the pace under the hero value.</li>
      <li>Speed gauge: no pace label (a pace line sits under the value), wider, shorter needle with no hub and a hint of the status color, the min, middle and max values inside the ring, a clean glow (no grey fade), and a Light treatment of the arc gradient and glow. Race track: time column with Time to finish, Started and ETA; the lane line stops before the finish strip. KPI tile: new <code>detail</code> slot. New <code>formatDayPart</code> helper (Tomorrow, Yesterday, weekday, date).</li>
      <li>Added Speed gauge, Race track and Race car (Data viz). The gauge is a semicircle with square ends, a gradient from a darker shade of the status color, an inner glow cut at the value and a tapered needle, all from status tokens. The car artwork lives in <code>src/assets/race/race-car-f1-top.svg</code>; its extra colors are not tokens.</li>
      <li>KPI tile, large: new <code>visual</code> slot (graphic left of the value) and <code>titleHidden</code>. Value steps now run 136 down to 56.</li>
      <li>Fact card: new <code>layout="list"</code> (off by default): label left, values right on one column, <code>data/axis</code> hairlines. Used by Run speed.</li>
      <li>Chart card: optional <code>subtitle</code> (prop or slot) under the title, and <code>oneLine</code> (title cut with an ellipsis, full text in its title attribute; off by default, an accepted INFO-23 exception for Run speed).</li>
    </ul>

    <h2>December 2, 2026: Shift throughput review</h2>
    <ul>
      <li>Shift throughput: the crew tile no longer uses the <code>quiet</code> prop. A crew on or above target shows the positive status ("On target" or "Above target"), a short crew shows the negative one. The <code>quiet</code> prop stays available in Crew size indicator.</li>
    </ul>

    <h2>December 3, 2026: Welcome review (pending approval)</h2>
    <ul>
      <li>Person tile: photos are rounded squares instead of circles (a circle reads as a video call), slightly larger in the grid (104 px). The large card always shows a 4:5 portrait (352 x 440 px) cropped from the photo, or the square avatar without a photo. Center crop, a little above the middle. Added the Person tile story.</li>
      <li>Highlight: removed the ring on the active grid card. Background color always comes from the photo (or the avatar color without one): the large card has an ambient background and the active grid card the same ambient background. Other cards keep full opacity. Removed <code>color/border/highlight</code>.</li>
      <li>Job title: every user shows it below the name in <code>text/secondary</code> at 28 px or more; without one (not filled in Admin) only the name shows. Grid and side-by-side cards cut name and title to one line; the large card shows both in full.</li>
      <li>Every Welcome layout sits in a container (surface gradient, border, radius lg) with a top bar: "New this week!" in the card title role and <code>text/primary</code>, and the company logo (Light and Dark variants), which fits the label's line so the top bar keeps its height. 4 or more: the large card fills the container at the sides and bottom. 1 to 3: the container wraps the cards.</li>
      <li>New story: Grid without a company logo.</li>
      <li>Welcome review fixes: 1 to 3 people show a 4:5 portrait too (320 x 400 px), initials stay square. With more than 9 users the cards shrink only enough to show 48 px of the next row, and that row dims to 30% with a soft fade.</li>
    </ul>

    <h2>December 2, 2026: News (pending approval)</h2>
    <ul>
      <li>News redesigned from the product owner's definition: line log messages from the last 24 hours sent as Alert, High five, Good catch or Rally cry, newest first. Plain messages never show. No pages and no ticker: the last row is cut and fades out, and the list scrolls once halfway through the slide's time.</li>
      <li>News is a compact log: one card, a row per message split by hairlines, 8 to 10 messages at a glance. News item rows: type (filled Material icon and word in an aligned column), the message with its line breaks, and the time at the right in <code>text/secondary</code> ("Yesterday, 10:56 PM" within 24 hours, new <code>formatNewsTime</code>). Removed the author, the chat type and the date on today's items. Added the <code>front_hand</code>, <code>sports_handball</code> and <code>campaign</code> filled icons.</li>
      <li>News polish: 5 or more messages show as rows of one log card, 1 to 4 as one card each, taller. Every type has a tinted icon tile (alerts too: no extra wash). A new message, shown for the first time, gets a soft gradient and border in its type's tone and reads "New, 6:45 PM" (News item <code>isNew</code>). Time uses Geist with tabular figures, and rows enter with a short stagger. Types moved to <code>newsType.ts</code>.</li>
      <li>News review fixes: "New," uses the time's own style, the icon tile keeps its tint on a new row, plain log rows have square corners so the hairlines are straight, while a new message stays a rounded highlighted card inside the log, and the cut row only dims to 45% instead of fading out.</li>
      <li>Added <code>color/status/info/content</code>, <code>subtle</code> and <code>subtle-border</code> (blue, Dark and Light): informational, not a performance status. Used by Rally cry. Figma variables pending.</li>
    </ul>

    <h2>December 1, 2026: Highlight and Company update (pending approval)</h2>
    <ul>
      <li>Added the Highlight slide. It covers Highlight and Company inherited highlight, which differ only in the header title and an "Inherited from" line with the <code>network_node</code> icon. Removed the Company inherited highlight proposal and its headline and message hierarchy.</li>
      <li>Added the Attachment view (Content), shared by Highlight and Company update. It replaces the Media frame: one image or PDF at any aspect ratio, PDF pages side by side (at most 3), and text below that shrinks the attachment.</li>
      <li>Company update uses the Highlight layout without text. Removed the page counter and the "file cannot load" story.</li>
      <li>Welcome redesigned from the product owner's definition: users created this week, header "Welcome to &lt;location&gt; this week!". 1 to 3 people side by side; 4 or more in a 3 x 3 grid with the highlighted person in a large card; more than 9 cut the next row and scroll as the highlight moves. Added the Person tile (replaces the Person card) and the shared Loading state.</li>
      <li>Added <code>color/avatar/foreground</code> and <code>color/border/highlight</code> (ring on the highlighted Welcome card: near white in Dark, gray in Light). Light avatar colors are intense with white initials. Welcome cards for 1 to 3 people take the highlighted card's proportion and ambient background. The ambient tint now comes from the photo's dominant color, so photo and initials cards look balanced in Light.</li>
      <li>Added six avatar colors, <code>color/avatar/background-1</code> to <code>6</code> (Dark and Light, initials at 7.9:1 or more). The highlighted Welcome card takes an ambient background from the photo. Names in the grid show on one line.</li>
      <li>Added the <code>content</code> type role (Inter Regular 32/40) for free text. It reuses the existing sizes; its Figma text style is pending.</li>
    </ul>

    <h2>November 29, 2026: Shared pieces from the pilot review (pending approval)</h2>
    <ul>
      <li>Crew size indicator: new <code>quiet</code> prop. On or above target it stays neutral ("Target 6.0"); only a short crew shows a status. Round 2 slides use it; Run throughput is unchanged.</li>
      <li>Progress bar: new <code>lg</code> size (48 px track) for a slide's main progress view; hatching matches the charts.</li>
      <li>Chart card: the title wraps instead of running past the card edge (long product names, INFO-23).</li>
      <li>Metric cell: the second line wraps inside the cell instead of running past it.</li>
      <li>Bar list: new <code>noData</code> row flag (no bar, value in text/secondary), for assets that are not reporting and zero values.</li>
      <li>Step flow chart: rebuilt for Line balance. The WIP between steps is the bar, the steps are labels with their completed count, and the WIP limit is a dashed labeled line.</li>
      <li>Person card: fills the height it is given with content centered; photo 240 px.</li>
      <li>Material icon: added <code>checklist</code> (outlined), for pending data sheets.</li>
      <li>Added Fact card (Card): secondary facts as one group next to a hero tile. Used by Discrete location, Discrete station, Shift (Fast cycles), Operations and X-Bar R. Facts are 16 px apart.</li>
      <li>Chart geometry: <code>evenGrid()</code> gives even gridlines (500, 1,000, 1,500) for round 2 hourly charts.</li>
      <li>Line chart: new <code>bands</code> prop marks stops (negative) and slowdowns (warning) as tinted periods with an icon and a label. Axis and target line come from Chart geometry.</li>
      <li>Foundations: added <code>color/status/{positive, warning, negative, neutral}/subtle</code> and <code>/subtle-border</code> in Dark and Light, for the Run status badge. Content text on subtle passes 4.5:1 in both modes.</li>
      <li>Added Run status badge (Status): a line's run state as a tinted pill with its own filled icon (Running, Slow running, Ramp up, Changeover, Stopped, Breakdown, Inactive). Added the seven run state icons to Material icon.</li>
      <li>Added <code>chartGeometry.ts</code> (Data viz): bar 62% of its slot up to 104 px, 8 px gap floor, radius <code>min(10, bar x 0.15)</code>, shared target line, axis and hatching. Applied to Hourly bar chart (no visible change), Mini hourly bars, Bar list and Step flow chart.</li>
      <li>Mini hourly bars: redrawn in SVG with the shared geometry (62% bars instead of fixed 4 px gaps, scaled radius, the full chart's hatching and a data/axis baseline).</li>
      <li>Bar list: end radius from the geometry (4.8 px instead of 8 px) and the shared hatching.</li>
      <li>Location table (Table): now the shared row layout. Row cards on the sheet, headers on the sheet, location name with a detail line, rows that fill the page between 112 and 184 px.</li>
      <li>Added Metric cell (Table): the row hero, value and target in a raised container instead of a larger font.</li>
      <li>Media frame (Content): no card padding or caption row; the file carries the card finish. New <code>loading</code> prop and a No content message. The update's name moves to the slide header.</li>
    </ul>

    <h2>November 29, 2026: Round 2 slides (pending approval)</h2>
    <ul>
      <li>Hourly bar chart: new optional <code>gridValues</code> prop for scales with meaningful steps. Hourly OEE passes 50% and 100%. Without it, the axis keeps every other nice step.</li>
      <li>Hourly bar chart: a value label that the target line crosses gets a surface-colored plate, so the dashes no longer show between the digits. Labels clear of the line are unchanged.</li>
      <li>Mini hourly bars: the current hour keeps a minimum height of 8 px, so a stopped line's hatch stays visible. The slide may name the bars with a column header instead of a text summary.</li>
    </ul>

    <h2>November 28, 2026: Overnight slides (pending approval)</h2>
    <ul>
      <li>Added Person card (Content). Used by Welcome.</li>
      <li>Added Media frame (Content). Used by Company update.</li>
      <li>Added News item (Content), Empty state message (Feedback) and the content icons campaign, chat, celebration, person, image and inbox (Icon, outlined). Used by News.</li>
      <li>Added Location table (Table), Status value (Status), Mini hourly bars (Data viz) and the T4 Table template. Used by Shift dashboard and the other multiple location slides.</li>
      <li>Added Step flow chart (Data viz): steps in process order with labeled WIP. Used by Line balance.</li>
      <li>Added Line chart (Data viz): one metric over time with labeled reference lines. Used by Counts.</li>
      <li>Added Bar list (Data viz) and the T2 List + support template.</li>
      <li>Added Progress bar (Data display): completed of planned with an optional pace marker. Used by Run speed.</li>
      <li>Hourly bar chart: new optional <code>format</code> and <code>tickFormat</code> props, so OEE and rates show their unit (84.2%). Counts keep the default.</li>
    </ul>

    <h2>November 28, 2026: Guidelines and figures</h2>
    <ul>
      <li>Added the Guidelines pages (Overview, Accessibility, Information design, Brand expression) in English and Spanish, with a Language switch in the Storybook toolbar.</li>
      <li>Added <code>--rz-tv-figures-proportional</code> and <code>--rz-tv-figures-tabular</code>, and the roles <code>--rz-tv-figures-clock-time</code> and <code>--rz-tv-figures-table</code>.</li>
      <li>Clock time now uses tabular figures (A11Y-05). Every other style stays proportional. Future tables use tabular figures on numeric columns.</li>
      <li>Added Noto Sans script fallbacks to the Geist and Inter font stacks.</li>
    </ul>

    <h2>November 27, 2026: Type variables and text styles</h2>
    <ul>
      <li>Added the Figma variable collection <strong>TV type</strong>: <code>font/family/{display, text}</code>, <code>font/weight/{regular, medium, semibold, bold}</code>, <code>font/size/{sm, md, lg, xl, 2xl}</code> (28, 32, 44, 104, 136) and <code>font/line-height/{2xs, xs, sm, md, lg, xl, 2xl}</code> (34, 36, 40, 48, 52, 104, 136). Code mirrors them as <code>--rz-tv-font-size-*</code> and <code>--rz-tv-line-height-*</code>.</li>
      <li>Added 16 Figma text styles bound to those variables, one per <code>--rz-tv-type-*</code> token. Every text layer in the components and the final slides uses one.</li>
      <li>Secondary KPI unit 36 / 43.2 to 32 / 40 (reuses the card title size). The 36 px size is gone.</li>
      <li>Primary KPI unit line height 52.8 to 52 (on the 4 px grid).</li>
      <li>Footer text 22 / 28 to 28 / 34; the footer inline logo 20 to 24 px. The 22 px style is gone.</li>
      <li>Merged identical styles: <code>context</code>, <code>axis</code>, <code>legend</code> and <code>footer</code> are now <code>body</code>; <code>axis-strong</code> is now <code>body-strong</code>.</li>
      <li>Removed the old <code>--rz-tv-font-size-*</code> values (44, 56, 80, 120, 200). The names now hold the new scale.</li>
      <li>Fixed: slide title tracking was computed on its parent (-0.64 px instead of -0.88 px). X-axis labels moved 5 px down to match Figma.</li>
      <li>Figures are now proportional in every style, in code and in Figma (Numbers: Proportional uppercase/lining). Values only change with the slide, so tabular figures added gaps without a benefit.</li>
      <li>Figma: the three Light final slides had a 1918 px sheet; it now fills 1920 px like the Dark ones.</li>
    </ul>

    <h2>November 26, 2026: Elevation and Storybook cleanup</h2>
    <ul>
      <li>Added <code>elevation/sheet/shadow</code> (Dark #000204 at 24%, Light #1A2440 at 12%) and the effect style <code>elevation/sheet</code> (0 4px 24px). The slide sheet uses it instead of a fixed color.</li>
      <li>In Figma, every card and sheet shadow now uses the <code>elevation/card</code> or <code>elevation/sheet</code> style. The loose shadows were replaced.</li>
      <li><code>elevation/card/small</code> and <code>/large</code> now have code syntax and are scoped to effects only.</li>
      <li>Removed Foundations, Palette variants (out of date) with its variant token files and generator script.</li>
      <li>Stories no longer come in Dark and Light pairs. The Theme switch in the Storybook toolbar controls the mode.</li>
    </ul>

    <h2>November 26, 2026: Run throughput refinements</h2>
    <p>Validated in Figma (TV Component library, final slides of November 26) and applied in code.</p>

    <h3>Spacing (breaking)</h3>
    <ul>
      <li>Spacing moves from an 8 px base to a <strong>4 px base</strong>. This replaces the earlier 8 px base decision.</li>
      <li>Added global primitives <code>space/0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96</code> (<code>--rz-space-{n}</code>).</li>
      <li>Added semantic tokens <code>spacing/3xs</code> to <code>spacing/3xl</code> (<code>--rz-spacing-{size}</code>): 4, 8, 12, 16, 24, 32, 40, 64, 96.</li>
      <li>Removed the 8 px tokens <code>--rz-space-3xs</code> to <code>--rz-space-3xl</code>. Each use moved to the token with the same pixel value.</li>
      <li>Snapped to the grid: Stat tile bottom padding 37 to 36, Hourly bar value gap 14 to 12, Status band vertical padding 18 removed (fixed 76 px height, centered), x-axis row 52 to 56.</li>
    </ul>

    <h3>Color tokens</h3>
    <table>
      <thead><tr><th>Change</th><th>Token</th></tr></thead>
      <tbody>
        <tr><td>Renamed</td><td><code>color/status/positive</code> to <code>color/status/positive/content</code></td></tr>
        <tr><td>Renamed</td><td><code>color/status/warning</code> to <code>color/status/warning/content</code></td></tr>
        <tr><td>Renamed</td><td><code>color/status/negative-text</code> to <code>color/status/negative/content</code></td></tr>
        <tr><td>Removed</td><td><code>color/status/negative-fill</code> (bars and legend now use <code>negative/content</code>)</td></tr>
        <tr><td>Added</td><td><code>color/status/{positive, warning, negative}/fill</code> and <code>/on-fill</code></td></tr>
        <tr><td>Updated</td><td><code>positive/content</code>, <code>warning/content</code>, <code>negative/content</code> (Light #CC3820), <code>surface/raised</code> (now translucent), <code>data/neutral</code> (Light #5089F0)</td></tr>
      </tbody>
    </table>

    <h3>Typography</h3>
    <ul>
      <li>Added <code>--rz-font-family-text</code> (Inter). <code>--rz-font-family</code> is now an alias of it.</li>
      <li>Added the TV type scale as role tokens <code>--rz-tv-type-{role}</code> in the TV platform file.</li>
      <li>KPI value 160 to 136 (Geist Bold), Stat tile value 96 to 104 (Geist SemiBold). Axis, legend and footer text use Inter.</li>
    </ul>

    <h3>Components</h3>
    <ul>
      <li>Added: Status band, Chart legend item, Chart card.</li>
      <li>Removed: Trend arrow, Trend indicator, Panel container (no remaining uses).</li>
      <li>KPI tile, large: Status band replaces the status line. No badge.</li>
      <li>Stat tile: status moves to a 76 px footer on <code>surface/raised</code>. Prop <code>meta</code> renamed to <code>statusText</code>; added <code>showStatus</code>.</li>
      <li>Status icon: filled glyphs.</li>
      <li>Hourly bar: below-target bars use <code>negative/content</code>, with a filled octagon icon.</li>
      <li>Chart legend: Target swatch uses <code>text/secondary</code>.</li>
      <li>Slide header: configuration name and its divider removed. Prop <code>slideSetName</code> removed.</li>
    </ul>
  </DocPage>
</template>
