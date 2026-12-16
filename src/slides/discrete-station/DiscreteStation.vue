<script setup lang="ts">
import { computed, ref } from 'vue'
import ChartCard from '../../components/card/ChartCard.vue'
import KpiTile from '../../components/card/KpiTile.vue'
import StatTile from '../../components/card/StatTile.vue'
import FactCard, { type Fact } from '../../components/card/FactCard.vue'
import ChartLegendItem from '../../components/data-viz/ChartLegendItem.vue'
import BarList, { type BarListRow } from '../../components/data-viz/BarList.vue'
import { evenGrid } from '../../components/data-viz/chartGeometry'
import HourlyBarChart from '../../components/data-viz/HourlyBarChart.vue'
import type { FillStatus, Status } from '../../components/status/status'
import { formatCount, formatPercent, formatStepTime } from '../../utils/format'
import { useElementSize } from '../../utils/useElementSize'
import type { DiscreteStationData, ProblemCategory, StationState } from './types'

// Round 6 (user feedback): Quality is back, together with Steps completed in ONE Fact card (the stacked FactCard with
// `detailBelow`, as Discrete location): "Steps completed 14 / this shift" and "Quality 98.5% / 1 reworked"; without a value
// Quality reads "-" and "Not tracked". It replaces the Steps completed StatTile; the top row stays 2fr 1fr 1fr.
// SOURCE CAVEAT: the product returns a PLACEHOLDER for station yield today (docs/agent/source-notes/discrete-station.md,
// item 6: "-" and "REWORKED: 0" always). The real value must come from the data team before this reads true on a TV.
// Top problems: neutral pills (surface/raised, 4 px text/secondary end edge, text/primary and /secondary text), the
// platform's symbology: a marker before the count (circle = unplanned, asterisk = planned) colored by the problem type
// (Avl, Perf, Qual, Unalloc; existing tokens, see TYPE_COLOR) and a legend row at the top of the card. Type and planned
// flag are optional in the data (not confirmed for station summaries in the source note; the Pareto problem summaries
// carry both); a row without a type gets a neutral circle. The legend lists only what the rows use. Each row's accessible
// name says the type and planned flag in words. Bottom row alignment from round 5 is unchanged.
// Overrides the Steps completed card, the red bars and the Fact card note below.
// Round 5 (user feedback): Steps completed is a secondary KPI card (StatTile "Steps completed", "14" with "this shift"
// as its unit, no feedback line, footer height reserved) in a third top column: 2fr 1fr 1fr = 896 / 448 / 448. The
// chart header is a plain title again (normal chart-title size, as the plan; the hourly slides' 44 px title is for the
// measure-only titles there). Bottom row: chart 2/3 and Top problems 1/3 (at 448 px the names wrap and the more line clips); the edges do not line up with the third top card.
// Top problems bars are red: soft negative tint fill, 4 px negative end edge, never shorter than the text. Quality stays out.
// Overrides the header total and the 2/3 + 1/3 rows in the plan below.
// Design plan (round 4, user feedback on the round 3 build, 2026-12-08)
// Sources: docs/agent/source-notes/discrete-station.md, guide "Discrete Station", KB
// discrete-station-1.png, published round 3 capture, the platform Problems list (reference for top
// problems), approved Shift throughput (two-card proportions, quiet secondary feedback). Round 3
// decisions not changed here still hold (states and timer rules, unique steps per hour, no quality
// pie; see docs/agent/questions.md).
//
// QUESTION
// Guide: "Is this station keeping pace?" Kept in spirit. Proposed wording for the guide (not edited):
// "Is the current step on time, and are this station's steps on target this shift?"
// Why: the data supports two readings of "pace", right now (active step vs its target) and over the
// shift (average step time vs average target). The wording names both, in the order they matter.
//
// UNDERSTANDING
// Data (source note; unchanged from round 3):
// - state: running | overGrace | over | idle; timerSeconds: time left, time over, or time idle.
// - stepsCompleted: unique steps completed at this station this shift.
// - averageStepSeconds / averageTargetSeconds: mean running time and mean target of those steps
//   (absent when none). Running time includes the step's work at other stations (caveat, logged).
// - quality / reworked: NOT computed for a station in the product (always "-" and "0 reworked").
// - problems: station problem summaries this shift: name (may carry an asset prefix), occurrences,
//   seconds lost. The product sorts by time lost and shows 5.
// - hourly: unique steps by the hour of final completion (round 3 data rule), so the bars add up to
//   stepsCompleted.
// Intent: tell the operator whether the step in hand is on time (or the station waits), and whether
//   steps run longer than they should across the shift; problems say why, hours say when.
// Required elements (guide must show): state and timer; steps completed; average step time against
//   target; quality yield; top problems; steps per hour. User (round 4): timer with its time unit;
//   average step time as a full secondary KPI card with feedback; a compact accessible pareto with
//   count, name, minutes and the bar behind the name.
//
// ANSWER (hero)
// Hero KPI tile, value = timer WITH its unit (KpiTile `unit`, same baseline): under one hour "m:ss"
// + "min" ("2:44 min", leading zero dropped); from one hour "h:mm" + "h" ("1:42 h", seconds dropped:
// at hours the seconds are noise). The unit names the first field, so the format is never ambiguous.
// Titles and band (round 3, unchanged): running "Time left in this step" / positive "On time";
// overGrace "Over step time by" / warning "Over step time, in grace"; over "Over step time by" /
// negative "Over step time"; idle "Idle for" / warning "Idle, no step running".
// Second level: Average step time Stat tile (shift reading of pace). Third: chart (with the steps
// total) and top problems.
//
// MUST SHOW, mapped
// - State and timer: hero.
// - Average step time against target: Stat tile, title "Average step time", value "9:55" unit "min"
//   (same formatter; "1:02 h" from one hour), footer Status line (quiet secondary feedback as Shift
//   throughput): at or under target: positive icon, text/secondary "Under target 10:30" ("On target"
//   when equal on the shown values); over: negative icon and color "Over target 5:00". Time words are
//   "Under / Over", not "Below / Above" (lower is better). No step yet: value "-", no status, neutral
//   "No steps yet". This replaces round 3's neutral-when-on-target rule: user asked for the feedback.
// - Steps completed: total in the "Steps completed per hour" chart card header (actions slot), the
//   Counts header pattern: value "14" (chart-value role, neutral) with caption "this shift" under it.
//   See the decision below.
// - Quality yield: NOT shown while the product has no station value (see decision below).
// - Top problems: compact pareto card "Top problems" (component below).
// - Steps per hour: Hourly bar chart, unchanged from round 3.
//
// DECISION: steps completed (user question 3). Recommended: inside the chart (header total).
// - The total is the sum of the bars it sits on (round 3 unique-step rule), so the number and its
//   breakdown read together and cannot look like two measures.
// - The top row stays a clean two-card row (hero 2/3, average 1/3), the proportion of Shift throughput,
//   and the hero gets the width the timer plus unit needs.
// - The fact card option would pair steps with Quality, which has no data for a station today: half
//   of the card would read "-" / "Not tracked" on every TV (filler, subtraction rule). Quality is not
//   needed to answer "keeping pace".
// - Close call only if the user wants Quality visible now: then option B, top row hero 1/2, average
//   1/4, fact card 1/4 (steps + quality, quality "-" with "Not tracked"), and the chart header has no
//   total. Builder builds A unless the user picks B.
//
// TOP PROBLEMS (compact pareto)
// Row = one problem: a horizontal bar drawn BEHIND the label (full row height, starts at the left
// edge of the label column), the label on top: count prefix "9 ×" (body-strong, text/secondary) then
// the name (body-strong, text/primary); time lost at the right, outside the bar, chart-value role,
// right aligned. No category dot, no units lost, no impact, no legend (user: only count, name, minutes).
// - Order: time lost descending (the product's rule); ties by count descending, then name A to Z.
// - Scale: bar length = seconds lost / largest seconds lost shown, over the label column width (the
//   first row is full). Linear from zero. Minimum bar = 2 x corner radius (a visible stub), so a small
//   loss is never invisible; zero seconds draws no bar.
// - Rows: 3 (the height left under the top row). "+N more" rule: when there are more than 3 problems,
//   one line under the rows, body, text/secondary: "+2 more, 6m" (count of hidden problems and their
//   summed time), so the cut is honest. No line when 3 or fewer.
// - Time format: whole minutes as the platform ("4m"); "<1m" under 60 s; "1h 5m" from one hour. Rounded
//   to the nearest minute; the bar keeps the exact proportion.
// - Contrast, Light and Dark: the text never sits on a saturated fill. Bar fill = a tint of the data
//   color (new semantic token status/negative/subtle (round 5: red, the approved soft family); the
//   Builder tunes and runs tokens:check) so text/primary and text/secondary pass 4.5:1 on the fill AND
//   on the card where the bar ends behind the text. The bar length reads through a 4 px solid
//   data/neutral end edge (rounded end) that passes 3:1 against the card (non-text contrast, A11Y).
//   Text color never changes along the bar.
// - Long names: wrap, never cut (INFO-23), at most the lines they need; the bar grows to the row's
//   height (padding xs above and below the text). Exception to "same bar thickness in every list"
//   (system rules): here the bar is the label's background, not a mark beside it; comment it in code.
//   The count prefix stays on the first line with the name (non-breaking space after "×").
// - Accessibility: list semantics; each row's accessible name "Waiting for materials, 9 times,
//   4 minutes lost". Bars are decorative to assistive tech (aria-hidden).
// - Empty: "No problems logged this shift" (body, text/secondary), as round 3.
// Component: evolve BarList with a variant `variant="behind"` (label over the bar, value outside), so
// one ranked-bar component stays (its inventory already covers top problems). New props for the row:
// `prefix` (the count). The default variant and the Pareto, Cycles and other users do not change.
// Story and Docs entry for the variant (Light and Dark, long name, "+N more", tiny value), Changelog.
// The "+N more" line belongs to the slide (or a `moreText` prop), not to each row.
//
// NOT SHOWN
// - Quality yield and reworked: no station data (placeholder in the product). Logged for the product
//   team; returns as option B when a value exists.
// - Steps completed as a separate fact or tile: shown once, as the chart total.
// - Category dot, units lost, impact, legend of the platform list: not asked, and color only.
// - Problems 4 and 5: replaced by the "+N more" line.
// - Quality pie, Run status badge: as round 3.
//
// LAYOUT (1920 x 1080, content 1840 wide, 24 px gaps), option A
// Columns 2fr / 1fr in both rows, so the edges line up: top row (380 px) hero 1211 px + Average step
// time 605 px; bottom row chart 1211 px + Top problems 605 px (label column about 360 px after the
// 120 px time column and gaps; names wrap to two lines at most for typical names).
// a) Two rows, 2/3 + 1/3 each, steps total in the chart header. CHOSEN.
// b) Option B above (three top cards 1/2, 1/4, 1/4, bottom 2/3 + 1/3): kept as the fallback.
// c) Problems full width under a narrower chart row: problems are the "why", not the answer; they do
//    not earn the width.
// Why a: the answer reads in the top row (now, then shift), the bottom pairs "when" with "why", and one
// two-column grid aligns every edge.
// Graphic references: Run throughput (hero, band, chart finish), Shift throughput (2/3 + 1/3 and the
// Stat tile footer), Counts (value in the chart card header). Layout reuse: the pair with Discrete
// location (same shell and hero tile language); not a template, the rows differ.
//
// COMPONENTS
// Reused: TvShell/SlideHeader, KpiTile (value + unit, band), StatTile (status, statusText, fit),
//   ChartCard (actions slot), StatusValue (header total, neutral), HourlyBarChart, format helpers.
// Changed: BarList (variant "behind", `prefix`), no new token (round 5 uses status/negative/subtle).
// New: none. Shared formatter formatStepTime ("m:ss min" / "h:mm h", value and unit separate) in
//   src/utils/format, also used by Discrete location.
// Types: quality and reworked can stay optional in types (unused in option A); no other change.
//
// SCENARIOS (first pass)
// 1. Base "On time": Station 3, Cell Module Assembly; "2:44 min" left, band positive; average 9:55 min,
//    footer positive "Under target 10:30"; chart total 14 this shift; 4 problems (Waiting for
//    materials 9 × 4m, Missing parts 4 × 2m, Torque tool fault 2 × 2m, plus one hidden: "+1 more, 1m").
// 2. Negative "Over step time": long station and location names; over by "6:12 min", band negative;
//    average 12:37 min, footer negative "Over target 5:00"; total 4; 1 long problem name that wraps
//    (no "+N more"); two hours at 0.
// Later, after approval: idle from shift start ("1:42 h", warning); over within grace (warning); no
// steps yet (average "-", "No steps yet", empty chart, total 0, no problems); times from one hour;
// equal to target; tiny loss (<1m, stub bar); 6+ problems; plus the general list (loading, stale,
// error, no shift, station not found shows the error state).
// Edge cases: target 0 (every step over; footer negative); timer exactly 1:00:00 switches to "1:00 h";
// ties in time lost.
const props = defineProps<{ data: DiscreteStationData }>()
const d = computed(() => props.data)

// Time lost, whole minutes as the platform: "4m", "<1m" under 60 s (but not 0), "1h 5m" from one hour.
function lost(seconds: number): string {
  if (seconds <= 0) return '0m'
  if (seconds < 60) return '<1m'
  const total = Math.round(seconds / 60)
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h) return m ? `${h}h ${m}m` : `${h}h`
  return `${m}m`
}

const HERO: Record<StationState, { title: string; status: FillStatus; text: string }> = {
  running: { title: 'Time left in this step', status: 'positive', text: 'On time' },
  overGrace: { title: 'Over step time by', status: 'warning', text: 'Over step time, in grace' },
  over: { title: 'Over step time by', status: 'negative', text: 'Over step time' },
  idle: { title: 'Idle for', status: 'warning', text: 'Idle, no step running' },
}
const hero = computed(() => HERO[d.value.state])

const timer = computed(() => formatStepTime(d.value.timerSeconds))

// Average step time (the shift reading of pace). Compared on the values shown, so words and numbers agree.
const average = computed<{ value: string; unit?: string; status?: Status; text: string }>(() => {
  const { averageStepSeconds: avg, averageTargetSeconds: target } = d.value
  if (avg == null || target == null) return { value: '-', text: 'No steps yet' }
  const a = formatStepTime(avg)
  const t = formatStepTime(target).value
  if (a.value === t) return { ...a, status: 'positive', text: `On target ${t}` }
  return avg < target ? { ...a, status: 'positive', text: `Under target ${t}` } : { ...a, status: 'negative', text: `Over target ${t}` }
})

// Top problems: time lost descending, ties by count descending then name A to Z; three rows and an honest
// "+N more" line for the rest.
const sorted = computed(() =>
  [...d.value.problems].sort((a, b) => b.secondsLost - a.secondsLost || b.occurrences - a.occurrences || a.name.localeCompare(b.name)),
)
// Steps completed and Quality share one Fact card. Quality is optional in the data: when absent the fact says "Not tracked",
// so the card never lies (the product returns a placeholder today, see the plan header).
const facts = computed<Fact[]>(() => {
  const { quality, reworked } = d.value
  return [
    { label: 'Steps completed', value: formatCount(d.value.stepsCompleted), detail: 'this shift' },
    {
      label: 'Quality',
      value: quality != null ? formatPercent(quality) : '-',
      detail: quality != null ? `${formatCount(reworked ?? 0)} reworked` : 'Not tracked',
    },
  ]
})

// Problem symbology of the platform's Problems list: the marker's color is the type, its shape is planned (asterisk) or
// unplanned (circle). Colors reuse existing tokens (no category tokens exist): Availability negative content, Performance
// warning content, Quality data/neutral, Unallocated text/primary; no type: neutral circle.
const TYPE_COLOR: Record<ProblemCategory, string> = {
  Availability: 'var(--rz-color-status-negative-content)',
  Performance: 'var(--rz-color-status-warning-content)',
  Quality: 'var(--rz-color-data-neutral)',
  Unallocated: 'var(--rz-color-text-primary)',
}
const TYPE_SHORT: Record<ProblemCategory, string> = { Availability: 'Avl', Performance: 'Perf', Quality: 'Qual', Unallocated: 'Unalloc' }
// The card is about 374 px tall (the legend row sits under the card, outside it): with the "+N more" line there is room for about 5 text lines in the rows. A row
// takes ceil(characters / 22) lines (the label column fits about 22 characters of body-strong with the marker), and rows
// are added, three at most, while they fit; the rest goes to the "+N more" line, so nothing is ever clipped.
const MAX_LINES = 5
const CHARS_PER_LINE = 22
const shown = computed(() => {
  const out: typeof sorted.value = []
  let lines = 0
  for (const p of sorted.value.slice(0, 3)) {
    const n = Math.max(1, Math.ceil((`${formatCount(p.occurrences)} × ${p.name}`).length / CHARS_PER_LINE))
    if (out.length && lines + n > MAX_LINES) break
    out.push(p)
    lines += n
  }
  return out
})
const rows = computed<BarListRow[]>(() =>
  shown.value.map((p) => {
    const times = `${formatCount(p.occurrences)} ${p.occurrences === 1 ? 'time' : 'times'}`
    const spoken = [p.name, times, `${lost(p.secondsLost)} lost`, p.planned ? 'planned' : 'unplanned', p.category?.toLowerCase()].filter(Boolean)
    return {
      id: p.id,
      label: p.name,
      prefix: `${formatCount(p.occurrences)} ×`,
      value: p.secondsLost,
      valueText: lost(p.secondsLost),
      marker: { shape: p.planned ? ('asterisk' as const) : ('circle' as const), color: p.category ? TYPE_COLOR[p.category] : undefined },
      ariaLabel: spoken.join(', '),
    }
  }),
)
// Legend: only what the rows use (types present, and Planned when a row is planned), so the key stays one line. The circle
// (unplanned) is the default marker and is named in each row's accessible name; its legend item is left out for room.
const legendTypes = computed(() => (Object.keys(TYPE_COLOR) as ProblemCategory[]).filter((t) => shown.value.some((p) => p.category === t)))
const legendPlanned = computed(() => shown.value.some((p) => p.planned))
const more = computed(() => {
  const rest = sorted.value.slice(shown.value.length)
  return rest.length ? `+${rest.length} more, ${lost(rest.reduce((n, p) => n + p.secondsLost, 0))}` : ''
})

// Small counts get whole-number gridlines (evenGrid would give 0.5 steps, shown twice as "1").
const grid = computed(() => {
  const top = Math.max(1, ...d.value.hourly.map((h) => (h.empty ? 0 : h.value)))
  return top <= 3 ? Array.from({ length: top + 1 }, (_, i) => i) : evenGrid(top)
})
const chartEl = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(chartEl)
</script>

<template>
  <div class="rz-discrete-station">
    <div class="top">
    <KpiTile class="hero" :title="hero.title" :value="timer.value" :unit="timer.unit" :band-status="hero.status" :band-text="hero.text" />
    <StatTile
      class="average"
      title="Average step time"
      :value="average.value"
      :unit="average.unit"
      :status="average.status"
      :status-text="average.text"
      fit
    />
    <FactCard class="facts" :facts="facts" detail-below />
    </div>
    <div class="bottom">
    <ChartCard class="chart" title="Steps completed per hour">
      <div ref="chartEl" class="chart-area">
        <HourlyBarChart
          v-if="width && height"
          :points="d.hourly"
          :grid-values="grid"
          :current-index="d.currentHourIndex"
          fade-future-ticks
          :width="width"
          :height="height"
        />
      </div>
    </ChartCard>
    <ChartCard class="problems" title="Top problems">
      <template v-if="rows.length">
        <BarList variant="behind" :rows="rows" />
        <p v-if="more" class="more">{{ more }}</p>
      </template>
      <p v-else class="empty">No problems logged this shift</p>
    </ChartCard>
    </div>
    <div v-if="rows.length" class="legend-row">
      <ul class="legend" aria-label="Problem types and symbols">
        <ChartLegendItem v-for="t in legendTypes" :key="t" type="marker" shape="circle" :swatch-color="TYPE_COLOR[t]" :label="TYPE_SHORT[t]" />
        <ChartLegendItem v-if="legendPlanned" type="marker" shape="asterisk" label="Planned" />
      </ul>
    </div>
  </div>
</template>

<style scoped>
/* Two row grids so each row keeps its own proportion (24 px gaps, 1920 wide, content 1840): top row (380 px) three
   cards 2fr 1fr 1fr = hero 896 px, Average step time 448 px, Steps completed 448 px; bottom row chart 2/3 (1211 px)
   and Top problems 1/3 (605 px). Top problems needs about 600 px: at 448 px every name wraps and the "+N more" line is
   clipped, so its left edge does not line up with the third top card (a stated exception). */
.rz-discrete-station {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-lg);
  display: grid;
  /* rz-raw: fixed top row height of the slide family (380 px), the legend row is auto */
  grid-template-rows: 380px minmax(0, 1fr) auto;
  gap: var(--rz-spacing-md);
}
.top,
.bottom {
  display: grid;
  gap: var(--rz-spacing-md);
  min-height: 0;
}
.top {
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr);
}
.bottom {
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
}
.chart-area {
  flex: 1;
  min-height: 0;
}
.legend-row {
  /* Same two columns as the bottom row: the key sits under the Top problems card it explains. */
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: var(--rz-spacing-md);
}
.legend {
  grid-column: 2;
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-xl);
  margin: 0;
  padding: 0;
  list-style: none;
}
.more {
  margin: 0;
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.empty {
  margin: 0;
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
</style>
