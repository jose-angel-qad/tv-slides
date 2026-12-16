<script setup lang="ts">
// =============================================================================================
// ROUND 4.1 (2026-12-16, user feedback on the round 4 first build). Latest word: overrides round 4 where it
// says so; everything else in round 4 holds (one list for the line, shift only, planned stops in the ranking and
// the total, no money, rank by output lost, top 7, neutral bars, name outside the bar). Logged in
// docs/agent/questions.md, "Pareto (round 4.1)".
//
// 1. Output lost and time lost: NOT a general equivalence (source note, Calculations 2 to 5). Per problem the
//    server computes output lost = minutes lost x the run's rate per minute + units entered on the problem
//    (scrap) - units made during the problem (Performance), floored at 0. So:
//    - Downtime stop (Availability, planned or not) with no units entered: output lost = time x rate. Same loss
//      in two units: an equivalence, but at the rate of the run at that moment (a row groups occurrences that
//      may come from runs with different rates, so the row is a sum, not one fixed ratio).
//    - Stop with scrap entered: time x rate + scrap. The product's "12m 30s + 40 cases" shows the extra units.
//    - Performance (slowdown): time is how long the line ran slow; output lost = time x rate - what it still
//      made. Much less than time x rate. Not an equivalence.
//    - Quality: little or no time, mostly units entered. Independent.
//    - Speed loss: output only, no time at all.
//    Decision: keep both numbers, together on the same label, joined by a middle dot (reads "and", never "="):
//    "380 cases · 27m". The output part leads (chart-value, text/primary, tabular); " · 27m" follows in
//    chart-value, text/secondary. Speed loss: "880 cases" alone (no "· -"). Time format unchanged ("1h 5m",
//    "45s" under a minute). The Time lost column goes away. The header total uses the same format
//    ("2,140 cases · 1h 52m"), so the total teaches how to read every row.
//
// 2. No column header row. Each part explains itself:
//    - Card title (card-title, left): "Lost output by problem this shift" (was "Lost output this shift"): says
//      what one row is (a problem), what the bar measures (lost output) and the window (this shift).
//    - Total (right of the title, unchanged): "Total lost 2,140 cases · 1h 52m".
//    - Row: marker + "3 ×" + name (the count and name explain themselves, "×" is the platform's convention and
//      the accessible name says "3 times"); the bar with its value and unit at the end; the time with its unit
//      ("27m") after the dot. Units are always written, so no column needs a name.
//
// 3. Columns (DataTable, no header, same dividers): Problem (about 760 px, marker + count + name, wraps, never
//    cut) and Output lost (the rest: Bar cell, bar from zero plus the label "380 cases · 27m" at its end).
//    Bar scale: max = largest row shown, with room reserved at the right for the longest label so the first
//    bar's label never clips (the Builder measures the widest label and subtracts it from the track).
//
// 4. "+N more" becomes the LAST TABLE ROW (replaces the line under the card): same height, padding and divider
//    as a problem row, muted: marker slot empty (keeps the text on the name's left edge), text "3 more
//    problems" (body-strong, text/secondary, no "×"), Output lost cell with NO bar and the label "130 cases ·
//    18m" in text/secondary at the bar's start. Why no bar: it is the sum of several problems, so its bar could
//    be longer than real rows and break the ranking the bars show. Time = sum of their seconds lost (the data
//    has it); output = sum of their output lost; no "· time" part when their time is 0. Shown only when more
//    problems exist than rows shown. Shown rows + this row = the header total.
//
// 5. Legend at the BOTTOM of the slide, outside the card, in the same slot as Run and Shift (Fast Cycles) (one
//    row under the card, gap md, ChartLegendItem style: body, text/secondary). Removed from under the title.
//    Structure, left to right, one line:
//      "Color:" [square swatch] Availability  [swatch] Performance  [swatch] Quality  [swatch] Unallocated
//      | (divider: 1 px border/subtle, 32 px tall, spacing xl each side)
//      "Shape:" [circle, text/secondary] Unplanned  [asterisk, text/secondary] Planned
//    - Group labels "Color:" and "Shape:" (body, text/secondary) name the encoding outright.
//    - Types use the square ChartLegendItem swatch in the type color, not a circle: the circle is a shape with
//      a meaning (unplanned), so drawing types as circles would mix the two keys. Rows keep the colored circle
//      or asterisk (one mark carries both: color = type, shape = planned).
//    - Both shapes drawn in text/secondary (neutral), so neither reads as a type color.
//    - Only types present in the shown rows are listed; the Shape group always shows both items (they explain
//      each other). New ChartLegendItem type `marker` (ProblemMarker inside) and a `swatchColor` for the
//      square, story + Docs + Changelog; no copied markup.
//    - Light and Dark: tokens only (status content tokens and data/neutral for swatches, text/secondary for
//      shapes, border/subtle divider).
//    - Color blindness (A11Y-12; Light red vs amber is still open with the user): the new legend does not solve
//      it, because the row mark is still the only place the type shows. Recommendation unchanged: if the check
//      fails, write the type in the row after the name, body, text/secondary ("· Availability"). Then the Color
//      group stays as the key for the marker, and the row word is the non-color signal. Not built until the
//      user decides (question in questions.md).
//
// 6. Empty (no problems this shift): EmptyState (Feedback) exactly, as News and Welcome: centered in the card
//    body, outlined icon 64 px text/secondary, title card-title text/primary, detail body text/secondary.
//    Icon `check_circle` (outlined, text/secondary: good news without a status color, no target, INFO-03).
//    Title "No problems this shift". Detail "Stops, slowdowns and rejects logged on {location} appear here."
//    The card keeps its title; the total and the legend are hidden (nothing to total or to key). The no shift
//    case stays as the product (slide skipped).
//
// Height budget (1920 x 1080): shell header about 120, sheet ends at about 988 (footer below). Body: padding md
// top; card = padding 40 + title row 44 + gap 24 + up to 8 rows (7 problems + the "more" row) x 76 = 608 +
// padding 40 = 756; gap md 16; legend row 34; padding lg bottom 24. Total about 846 of about 868 available.
// Names that wrap take rows away (line budget as round 4), and the "more" row then counts more problems.
//
// Scenarios, first pass (unchanged list): Default (10 problems, 7 rows + "3 more problems" row), Many problems
// (14, long names), No problems (EmptyState), each Light and Dark.
// =============================================================================================
//
// =============================================================================================
// ROUND 4 PLAN (2026-12-16, Planner, from docs/agent/source-notes/pareto.md and the user's capture of the
// platform's Problems panel). Latest word: it REPLACES the round 3 plan below, which stays only as history,
// together with the round 3 code (backup until the Builder rewrites it). Logged in docs/agent/questions.md,
// "Pareto (round 4 plan)".
//
// Question (final): "What cost this line the most output this shift?" (Researcher's proposal, kept.)
// Why not the guide's "What is costing this line the most?" with "sorted by time lost": the product ranks and
// sizes the bars by potential units lost (output the line could have made), not by time; Speed loss has output
// but no time, so time cannot rank every problem. "This shift": the TV always reads the current shift.
//
// ---------------------------------------------------------------------------------------------
// Understanding
// Data (field: source = technical note unless said):
// - One row per problem GROUP of the current shift (same problem type + category + planned flag + asset type,
//   or asset name with the enterprise flag). Fields: problem name (with asset prefix, "Filler - Jam"),
//   category (Availability, Performance, Quality), planned flag, occurrences, secondsLost, unitsLost (scrap and
//   other units entered on the stop), potentialUnitsLost (output lost; already includes unitsLost).
// - Speed loss row: computed by the server (expected output - actual - output explained by logged problems),
//   only when > 0, location list only, 1 occurrence (not a real count), 0 seconds.
// - "No Reason" rows: stops nobody gave a reason. With Speed loss they are "Unallocated".
// - Totals over ALL problems of the shift (not only the 7 shown), planned and Speed loss included.
// - Location unit (cases, EA); whole numbers, Cycle locations 1 decimal; time "1h 5m 3s".
// - Window: current open shift, start to now. No Shift / Run choice on the TV (server findCurrentShift). The
//   Shift / Run toggle in the user's capture belongs to the platform's interactive Problems panel, not the TV.
// - Costs: the payload carries cost fields that the TV decodes but never shows. Their meaning, currency and
//   when they are empty are NOT researched. The capture's "Impact" ($) comes from the platform, not the TV.
// - Machine sections (top 5 per machine type or name, A to Z) under the location list on Packing and Labor;
//   Cycle and Step show only sections. The location list is required on every type (the slide is skipped when
//   it is empty), so every line type has it.
// - No target, threshold or tolerance (Configuration). No game-like elements (Game-like elements).
// - Planned: counted in bars and totals. The server's Speed loss leaves planned stops (except Performance ones)
//   out of the "explained" output, which means the expected output already excludes planned stop time. This is
//   consistent with planned stops not counting against OEE, but the OEE formula itself was not read: to confirm.
//
// Intent: tell the crew and the supervisor which problem to attack first this shift. The longest bar is the
// answer; the others rank behind it on one scale, so the gap between #1 and #2 shows too.
//
// Required elements (Researcher's must show, with the user's capture):
// - Top problems ranked by output lost, largest first, with count, name and machine (in the name).
// - Time lost and output lost per problem.
// - Problem type (Availability, Performance, Quality, Unallocated) and planned or unplanned, not by color only.
// - Total lost for the shift, and an honest sign when only the top rows are listed.
// - (Per machine sections: open, see Not shown and question 3.)
//
// ---------------------------------------------------------------------------------------------
// Answer (hero): the ranked table of problems, one card for the whole body. Row 1 (longest bar) is the answer.
// Row hero column: Output lost (the bar and its value). Every other cell is secondary.
//
// Must show, mapped:
// - Ranked problems: rows, top 7 by potentialUnitsLost descending (ties: secondsLost, then name A to Z, so the
//   order is stable, INFO-11).
// - Count + name + machine: Problem column: [Problem marker] "3 ×" (body-strong, text/secondary, non-breaking
//   space) + "Filler - Jam" (body-strong, text/primary). Wraps to two lines, never cut (INFO-23). Speed loss has
//   no count prefix (its "1" is not a count): "Speed loss".
// - Output lost: Output lost column: a solid horizontal bar (data/neutral, chartGeometry thickness and radius,
//   true length from zero, no minimum except a 2 x radius stub for values > 0; 0 draws no bar) with the value
//   at its end, outside the bar, "905 cases" (chart-value, text/primary, tabular). Same scale for every row,
//   max = largest row shown (the first row is full). The name sits OUTSIDE the bar (guide's Claude idea), so a
//   short bar never hides it and the bar never lies about its length.
// - Time lost: Time lost column, right aligned, chart-value, text/secondary, tabular, "1h 5m" style as the
//   product (zero parts dropped; seconds only under one minute, "45s"). Speed loss: "-" (it has no time).
// - Problem type and planned: the platform's symbology already approved in Discrete station: Problem marker
//   before the count, color = type, shape = planned (asterisk) or unplanned (circle). Same token map as Discrete
//   station: Availability status/negative/content, Performance status/warning/content, Quality data/neutral,
//   Unallocated (No Reason and Speed loss) text/primary. A legend in the card header lists the types present,
//   then "Unplanned" (circle, text/secondary) and "Planned" (asterisk) when a row uses them, so the key matches
//   the capture. Type and planned flag also in each row's accessible name. These are categories, not status:
//   bars stay neutral (INFO-14 for the data mark; the colored marker is the approved exception for the key).
// - Total: card header, right: "Total lost 2,140 cases · 1h 52m" ("Total lost" body, text/secondary; values
//   card-title, text/primary). Over all problems of the shift, as the product.
// - Honest cut: when more than 7 problems, one line under the rows (body, text/secondary): "+4 more problems,
//   310 cases", so rows plus that line add up to the total.
// - Window: card title "Lost output this shift" (card-title). Names the measure and the window once; no "Top 7",
//   no location (already in the shell header).
//
// Not shown (with the user's capture as the list):
// - Units lost (scrap) as its own number: already inside output lost; a second units number makes people add
//   them twice. The capture's "Loss" column also shows only time and one units value.
// - Impact in money: the TV has no researched cost data (fields decoded, never used, meaning unknown). Not
//   invented. Open question 1; if the user wants it, the Researcher confirms the field first.
// - Shift / Run toggle and the "Problems" dropdown: interactive controls of the platform; a TV has no input.
// - Machine sections: one location list already names the machine in each row, and sections overflow the
//   screen (the old slide scrolls once mid-slide, A11Y-15 forbids it). Open question 3.
// - Translucent bar behind the name (capture) and the round 3 BarList "behind" pill: on a full-width Pareto a
//   pill floored to the text width makes short bars look as long as their names; the bar here must be true.
// - Cumulative percent line: not in the data, not needed to name #1.
// - Status band and status icons: no target (INFO-03). Unallocated is not red (the product's red is a type
//   color, not a status).
// - Gamification: none in the product (Researcher), none added.
//
// Layout (body: sheet padding as Counts and Cycles, one ChartCard):
// a) Bar list with the name inside or behind the bar (product, round 3 behind pill): short bars hide or
//    distort. Rejected.
// b) Vertical Pareto columns with a cumulative line: rotated or cut names, no cumulative data. Rejected.
// c) One table, as Run and Shift (Fast Cycles): columns Problem (about 680 px, marker + count + name, wraps),
//    Output lost (the rest, bar + value at the end, row hero), Time lost (200 px, right aligned). Header row with
//    the column names, 1 px row dividers, no sunken section (no live part). Chosen: reads in rank order, the
//    longest bar is the answer, names whole, two numbers aligned for comparison (A11Y-05), and it looks like the
//    Fast Cycles tables the user asked to match.
// Card header: title left, legend in the middle-left after the title, total right; one line.
// Rows fit: body about 820 px; card padding + header about 150, column header about 56, 7 rows at about 76 px
// (one line name, bar 32 px) = 532, "+N more" line about 50: about 790. Names that wrap take rows away: rows
// are added while the lines fit (as Discrete station's line budget), the rest goes to "+N more". Never scroll,
// never shrink text (INFO-12, A11Y-15).
// Graphic references: Run (Fast Cycles) and Shift (Fast Cycles) (table, header, dividers, type roles), Discrete
// station (Problem marker symbology and legend), hourly bar charts (bar color, radius, value label style).
// Layout reuse: the DataTable grid of Fast Cycles, because the data has the same shape (rows of one item with a
// name and two or three aligned values); not the Fast Cycles columns themselves.
//
// Components:
// - Reused: TvShell (slideRender), ChartCard (title, actions slot for legend and total), DataTable (columns,
//   header, dividers, cell slots), ProblemMarker, chartGeometry (HBAR_THICKNESS, barRadius).
// - Legend items: the Discrete station legend markup (ProblemMarker + short label). If the Builder needs it in
//   two slides, add a `marker` type to ChartLegendItem instead of copying markup (story, Docs, Changelog).
// - New: "Bar cell" (data-viz): one horizontal bar plus its value at the end, for a table cell. Why new:
//   BarList owns a whole list layout and cannot sit in DataTable columns; ProgressBar means progress toward a
//   goal (track and remainder), a Pareto bar has no goal. Story, Docs entry and Changelog line.
// - Types and mock rewritten (secondsLost, potentialUnitsLost, category incl. Unallocated, planned, isSpeedLoss,
//   noReason, occurrences, asset prefix in the name, location unit).
//
// Light and Dark: tokens only. Bars data/neutral (3:1 on the card in both themes), text tokens on the card,
// marker colors from status content tokens (both themes pass 3:1 as non-text). Builder checks A11Y-12
// (grayscale, color blindness): if Availability and Performance markers cannot be told apart, report it.
//
// Scenarios, first pass:
// - Base: packing line "Line 4 Case Packing", unit cases, 10 problems this shift: Speed loss first, a planned
//   changeover, a No Reason stop, Availability, Performance and Quality rows, asset-prefixed names; 7 shown and
//   "+3 more problems, 140 cases"; total over all 10.
// - Extreme: 14 problems with long asset-prefixed names that wrap (fewer rows fit, bigger "+N more"), large
//   values (12,480 cases, 3h 12m), long location name.
// After approval: no problems this shift (empty sentence, total "0 cases"), one problem (one full bar), all
// outputs 0, Cycle location (1 decimal), Speed loss not the leader, loading, stale, error; Light and Dark each.
// =============================================================================================
// Built (round 4.1). Row budget: see ROWS_PX. The type word after the name is the non-color signal (A11Y-12, user decision
// to follow the Planner's fallback because red and amber have almost the same luminance in Light).
// =============================================================================================
import { computed } from 'vue'
import ChartCard from '../../components/card/ChartCard.vue'
import BarCell from '../../components/data-viz/BarCell.vue'
import ChartLegendItem from '../../components/data-viz/ChartLegendItem.vue'
import ProblemMarker from '../../components/data-viz/ProblemMarker.vue'
import EmptyState from '../../components/feedback/EmptyState.vue'
import DataTable from '../../components/table/DataTable.vue'
import type { ParetoData, ParetoProblem, ProblemType } from './types'

const props = defineProps<{ data: ParetoData }>()
const d = computed(() => props.data)

const MAX_ROWS = 7
// Row budget: the table gets about 624 px (8 rows of 76, or 6 of 104). All rows share one height, as in Fast Cycles: 76 px when every name
// fits one line, 104 px when one wraps. The slide shows the most problems (up to 7) that fit together with the "more" row;
// the rest folds into that row.
const ROWS_PX = 624
const ROW_ONE = 76
const ROW_TWO = 104
// Characters of "{count} x {name} · {type}" that fit one line of the Problem column (body-strong, Inter 28).
const LINE_CHARS = 50

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

const typeOf = (p: ParetoProblem): ProblemType => (p.isSpeedLoss || p.noReason ? 'Unallocated' : p.category)
const TYPE_COLOR: Record<ProblemType, string> = {
  Availability: 'var(--rz-color-status-negative-content)',
  Performance: 'var(--rz-color-status-warning-content)',
  Quality: 'var(--rz-color-data-neutral)',
  Unallocated: 'var(--rz-color-text-primary)',
}
// Short type words of the tablet (Problems list legend) and Discrete station.
const TYPE_SHORT: Record<ProblemType, string> = { Availability: 'Avl', Performance: 'Perf', Quality: 'Qual', Unallocated: 'Unalloc' }
const TYPES: ProblemType[] = ['Availability', 'Performance', 'Quality', 'Unallocated']

/** "1h 5m": zero parts dropped; seconds only under one minute ("45s"). */
function formatDuration(totalSeconds: number): string {
  if (totalSeconds < 60) return `${Math.round(totalSeconds)}s`
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.round((totalSeconds % 3600) / 60)
  return [h && `${h}h`, m && `${m}m`].filter(Boolean).join(' ') || '0m'
}
const unitsText = (n: number) => `${number.format(n)} ${n === 1 ? d.value.unit.singular : d.value.unit.plural}`
const unitOf = (n: number) => (n === 1 ? d.value.unit.singular : d.value.unit.plural)
const timeText = (s: number) => (s > 0 ? formatDuration(s) : undefined)
const nameOf = (p: ParetoProblem) => (p.asset ? `${p.asset} - ${p.name}` : p.name)
// The type abbreviation never wraps alone: the last word of the name and the abbreviation form one unbreakable tail.
const nameHead = (p: ParetoProblem) => { const n = nameOf(p); const i = n.lastIndexOf(' '); return i < 0 ? '' : n.slice(0, i + 1) }
const nameTail = (p: ParetoProblem) => { const n = nameOf(p); const i = n.lastIndexOf(' '); return i < 0 ? n : n.slice(i + 1) }
// Speed loss has no count (its "1" is not a count). The count and the "x" are joined with a non-breaking space.
const countOf = (p: ParetoProblem) => (p.isSpeedLoss ? '' : `${p.occurrences}\u00a0\u00d7`)
const linesOf = (p: ParetoProblem) => Math.ceil((nameOf(p).length + TYPE_SHORT[typeOf(p)].length + 3 + (p.isSpeedLoss ? 0 : 4)) / LINE_CHARS)

// Rank by output lost; ties by time lost, then name A to Z, so the order is stable.
const ranked = computed(() =>
  [...d.value.problems].sort((a, b) => b.potentialUnitsLost - a.potentialUnitsLost || b.seconds - a.seconds || nameOf(a).localeCompare(nameOf(b))),
)
const heightFor = (n: number) => (ranked.value.slice(0, n).some((p) => linesOf(p) > 1) ? ROW_TWO : ROW_ONE)
const shownCount = computed(() => {
  const total = ranked.value.length
  for (let n = Math.min(MAX_ROWS, total); n > 1; n--) {
    if ((n + (total > n ? 1 : 0)) * heightFor(n) <= ROWS_PX) return n
  }
  return Math.min(1, total)
})
const shown = computed(() => ranked.value.slice(0, shownCount.value))
const rest = computed(() => ranked.value.slice(shownCount.value))
const rowHeight = computed(() => heightFor(shownCount.value))
const max = computed(() => Math.max(...shown.value.map((p) => p.potentialUnitsLost), 1))

const totalUnits = computed(() => d.value.problems.reduce((n, p) => n + p.potentialUnitsLost, 0))
const totalSeconds = computed(() => d.value.problems.reduce((n, p) => n + p.seconds, 0))
const restUnits = computed(() => rest.value.reduce((n, p) => n + p.potentialUnitsLost, 0))
const restSeconds = computed(() => rest.value.reduce((n, p) => n + p.seconds, 0))

const columns = [
  { key: 'problem', label: 'Problem', width: '760px' },
  { key: 'output', label: 'Output lost', width: 'minmax(0, 1fr)' },
]
type Row = { id: string; p?: ParetoProblem; more?: boolean }
const rows = computed<Row[]>(() => [
  ...shown.value.map((p) => ({ id: p.id, p })),
  ...(rest.value.length ? [{ id: 'more', more: true }] : []),
])
const R = (r: unknown) => r as Row

// Figure columns, sized by the widest value on the slide (shown rows and the "more" row).
const allUnits = computed(() => [...shown.value.map((p) => p.potentialUnitsLost), ...(rest.value.length ? [restUnits.value] : [])])
const allSeconds = computed(() => [...shown.value.map((p) => p.seconds), ...(rest.value.length ? [restSeconds.value] : [])])
const numberChars = computed(() => Math.max(...allUnits.value.map((n) => number.format(n).length)))
const unitChars = computed(() => Math.max(d.value.unit.singular.length, d.value.unit.plural.length))
const timeChars = computed(() => Math.max(1, ...allSeconds.value.map((t) => (timeText(t) ?? '').length)))

const legendTypes = computed(() => TYPES.filter((t) => shown.value.some((p) => typeOf(p) === t)))

function rowLabel(p: ParetoProblem): string {
  const count = p.isSpeedLoss ? '' : `${p.occurrences} ${p.occurrences === 1 ? 'time' : 'times'}, `
  const time = p.seconds > 0 ? `, ${formatDuration(p.seconds)} lost` : ''
  return `${typeOf(p)}, ${p.planned ? 'planned' : 'unplanned'}: ${count}${nameOf(p)}, ${unitsText(p.potentialUnitsLost)} lost${time}`
}
</script>

<template>
  <div class="rz-pareto">
    <ChartCard class="card" title="Lost output by problem this shift">
      <template v-if="ranked.length" #actions>
        <p class="total">
          <span>Total lost </span>
          <span class="total-value">{{ unitsText(totalUnits) }}</span>
          <span v-if="totalSeconds > 0" class="total-extra"> · {{ formatDuration(totalSeconds) }}</span>
        </p>
      </template>
      <DataTable
        v-if="ranked.length"
        class="table"
        :columns="columns"
        :rows="rows"
        :header="false"
        :fill="false"
        :row-min="rowHeight"
        :row-max="rowHeight"
      >
        <template #cell-problem="{ row }">
          <div v-if="R(row).more" class="problem more" role="group" :aria-label="`${rest.length} more problems, ${unitsText(restUnits)} lost`">
            <span class="marker-slot" />
            <span class="text" aria-hidden="true">{{ rest.length }} more {{ rest.length === 1 ? 'problem' : 'problems' }}</span>
          </div>
          <div v-else class="problem" role="group" :aria-label="rowLabel(R(row).p!)">
            <ProblemMarker class="marker" :shape="R(row).p!.planned ? 'asterisk' : 'circle'" :color="TYPE_COLOR[typeOf(R(row).p!)]" />
            <span class="text" aria-hidden="true">
              <span v-if="countOf(R(row).p!)" class="count">{{ countOf(R(row).p!) }}</span>{{ nameHead(R(row).p!) }}<span class="tail">{{ nameTail(R(row).p!) }}<span class="type">&nbsp;·&nbsp;{{ TYPE_SHORT[typeOf(R(row).p!)] }}</span></span>
            </span>
          </div>
        </template>
        <template #cell-output="{ row }">
          <BarCell
            v-if="R(row).more"
            muted
            :value="0"
            :max="max"
            :number="number.format(restUnits)"
            :unit="unitOf(restUnits)"
            :time="timeText(restSeconds)"
            :number-chars="numberChars"
            :unit-chars="unitChars"
            :time-chars="timeChars"
          />
          <BarCell
            v-else
            :value="R(row).p!.potentialUnitsLost"
            :max="max"
            :number="number.format(R(row).p!.potentialUnitsLost)"
            :unit="unitOf(R(row).p!.potentialUnitsLost)"
            :time="timeText(R(row).p!.seconds)"
            :number-chars="numberChars"
            :unit-chars="unitChars"
            :time-chars="timeChars"
          />
        </template>
      </DataTable>
      <EmptyState v-else icon="check_circle" title="No problems this shift" :detail="`Stops, slowdowns and rejects logged on ${d.location} appear here.`" />
    </ChartCard>

    <ul v-if="ranked.length" class="legend" aria-label="Legend">
      <li class="group" aria-label="Color, problem type">
        <span class="group-label">Color:</span>
        <ul class="items">
          <ChartLegendItem v-for="t in legendTypes" :key="t" type="category" :swatch-color="TYPE_COLOR[t]" :label="t" />
        </ul>
      </li>
      <li class="divider" aria-hidden="true" />
      <li class="group" aria-label="Shape, planned or unplanned">
        <span class="group-label">Shape:</span>
        <ul class="items">
          <ChartLegendItem type="marker" shape="circle" label="Unplanned" />
          <ChartLegendItem type="marker" shape="asterisk" label="Planned" />
        </ul>
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* Same sheet padding and legend slot as Run and Shift (Fast Cycles): card on top, the legend one row under it. */
.rz-pareto {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-lg);
  display: flex;
  flex-direction: column;
  gap: var(--rz-spacing-md);
}
.card {
  flex: 1;
  min-width: 0;
  min-height: 0;
}
.legend {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-xl);
  margin: 0;
  padding: 0;
  list-style: none;
}
.group {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-xs);
}
.group-label {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.items {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-lg);
  margin: 0;
  padding: 0;
  list-style: none;
}
.divider {
  width: 1px; /* rz-raw: fixed geometry, a thin divider line */
  height: 32px; /* rz-raw: fixed geometry, divider height */
  background: var(--rz-color-border-subtle);
}
.total {
  margin: 0;
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
.total-value {
  font: var(--rz-tv-type-card-title);
  color: var(--rz-color-text-primary);
}
.total-extra {
  font: var(--rz-tv-type-card-title);
  color: var(--rz-color-text-secondary);
}
.table {
  flex: none;
}
.problem {
  display: flex;
  align-items: flex-start;
  gap: var(--rz-spacing-xs);
  min-width: 0;
}
.marker {
  margin-top: var(--rz-spacing-3xs);
}
/* Keeps the "more" row's text on the same left edge as the names above it. */
.marker-slot {
  flex: none;
  width: 24px; /* rz-raw: fixed geometry, the 24 px Problem marker box */
  height: 24px; /* rz-raw: fixed geometry, the 24 px Problem marker box */
}
.text {
  min-width: 0;
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
}
.tail {
  white-space: nowrap;
}
.count,
.type,
.more .text {
  color: var(--rz-color-text-secondary);
}
.count {
  margin-right: var(--rz-spacing-2xs);
}
</style>
