<script setup lang="ts">
import { computed, ref } from 'vue'
import ChartCard from '../../components/card/ChartCard.vue'
import FactCard, { type Fact } from '../../components/card/FactCard.vue'
import KpiTile from '../../components/card/KpiTile.vue'
import StatTile from '../../components/card/StatTile.vue'
import { evenGrid } from '../../components/data-viz/chartGeometry'
import HourlyBarChart from '../../components/data-viz/HourlyBarChart.vue'
import type { FillStatus, Status } from '../../components/status/status'
import { formatCount, formatKpiCount, formatPercent, formatPercentTick, formatRate, formatStepTime } from '../../utils/format'
import { useElementSize } from '../../utils/useElementSize'
import type { DiscreteLocationData } from './types'

// Design plan (round 4, user feedback on the round 3 build, 2026-12-08)
// Sources: docs/agent/source-notes/discrete-location.md, guide "Discrete Location", KB
// discrete-location-1.png, published round 3 capture, approved Shift throughput (two-card proportions
// and the quiet secondary feedback "Above target 6.0"). Round 3 decisions not changed here still hold
// (no planned units, no hourly target, no quality pie, one unit name; see docs/agent/questions.md).
//
// QUESTION
// Guide: "How many units are finished, and is the line on pace?" Kept in spirit. Proposed wording for
// the guide (not edited): "How many units has this line finished this shift, and is its OEE on target?"
// Why: a step location has no planned units and no hourly target; "on pace" can only mean OEE (time
// earned by finished products over available time) against the location OEE target. The wording says
// what the slide can actually judge.
//
// UNDERSTANDING
// Data (source note; unchanged from round 3):
// - finished: step units finished this shift, whole number; one unit name (reporting unit, see log).
// - oee: shift OEE in percent, 1 decimal, can exceed 100. oeeTarget: location target, can be unset.
// - cycleSeconds: (shift time so far - planned downtime) / finished products, whole seconds.
// - unitsPerHour: finished units / hours since shift start (planned downtime included); 0 = none.
// - quality: rolled throughput yield in percent (first pass across step types). No target.
// - reworked: products with rework. No target.
// - hourly: units finished per hour slot; current hour partial. No hourly target.
// Intent: the crew sees how much they finished and whether the line is keeping up with its standard
//   (OEE vs target), so they know to push; the hours say when output dropped.
// Required elements (guide must show): units finished; current OEE above or below target; cycle time
//   and units per hour; quality and reworked units; hourly counts. User (round 4): OEE as its own KPI
//   card next to the main KPI with its target and secondary feedback; cycle time and quality together in
//   the remaining card.
//
// ANSWER (hero)
// Hero KPI tile "Finished this shift", value + unit ("34 units"), Status band = the slide's one primary
// feedback. The band says the verdict in words only: "On pace" (positive) or "Behind pace" (negative).
// The OEE numbers move to the OEE card, so the band no longer repeats them (round 3 band text
// "OEE 93.3%, 13.3 pts above 80% target" is retired). No target set: band warning "No OEE target set".
// Second level: OEE Stat tile (the evidence for the verdict). Third level: the fact card. Then the chart.
// Hierarchy check: 136 px count (hero) > 104 px OEE > 44 px facts > chart labels; the eye reads count,
// verdict, OEE and target, then supporting facts. Answers both halves of the question in the top row.
//
// MUST SHOW, mapped
// - Units finished: hero value and unit.
// - Current OEE above or below target: OEE Stat tile. Title "OEE", value "93.3%" (fit on, steps down
//   for "104.6%"), footer Status line (secondary feedback, the quiet look of Shift throughput):
//   at or above target: positive icon, text/secondary "Above target 80%" ("On target 80%" when equal);
//   below: negative icon and negative content color "Below target 80%";
//   no target: no status, neutral text "No target set".
//   Compare on the one-decimal values shown, so words and numbers agree (round 3 rule). The hero band
//   uses the same comparison, so band and card can never disagree.
// - Cycle time and units per hour: Fact card, fact 1: label "Cycle time", value "10:42 min", detail
//   "5.6 units/h". NEW: the time unit is written ("10:42" alone reads as hours or minutes; the user asked
//   the same for the station timer). Format: m:ss + " min" under one hour, h:mm + " h" from one hour
//   ("1:05 h"). Zero products: "-" with no detail.
// - Quality and reworked: Fact card, fact 2: label "Quality", value "98.5%", detail "1 reworked".
//   Both facts neutral (no target exists; status economy).
// - Hourly counts: Hourly bar chart, unchanged from round 3 (one bar per hour, direct labels, current
//   hour hatched, future ticks faded, no target line).
//
// NOT SHOWN
// - OEE numbers inside the Status band: the OEE card shows them; repeating is noise.
// - "+13.2%" as a delta: shown as the target on the OEE card instead (it was the distance to target).
// - Quality pie, planned total, hourly target line, legend, shift name: as round 3.
//
// LAYOUT (1920 x 1080, content 1840 wide inside the 40 px sheet padding, 24 px gaps)
// Proportion rule (from Shift throughput): two cards in a row split 2/3 and 1/3; three cards split
// 1/2, 1/4, 1/4 (hero keeps the largest share, secondary cards equal so their values sit on one
// baseline). Columns 2fr 1fr 1fr: hero 896 px, OEE 448 px, fact card 448 px.
// Top row 380 px (tile height); chart full width below.
// a) Hero 1/2 + OEE 1/4 + Fact card 1/4, chart full width. CHOSEN.
// b) Hero 2/3 + OEE 1/3 on top; fact card 1/3 beside the chart below: the chart loses a third of
//    its width and the facts split from the KPIs they support.
// c) Hero full-height left column, OEE and facts stacked right of it over the chart: shorter chart,
//    and two stacked 380 px cards do not fit the height.
// Why a: the whole answer (count, verdict, OEE vs target) reads in one row left to right in order of
// weight; the chart keeps full width for 8 to 12 hours. Fit checks: "104.6%" at 104 px is about 390 px
// in a 368 px content box, so StatTile `fit` steps it to 88 px; "Below target 80.5%" status line is
// about 320 px: fits. Fact card stacked: label 36 + value 52 + detail 36 per fact, two facts about
// 250 px in 380: fits.
// Graphic references: Run throughput (hero, band, hourly chart finish), Shift throughput (Stat tile
// footer feedback). Layout reuse: the Run throughput "hero + support + full width hourly chart" shape,
// same kind of question (a count with a pace verdict) and same data shape (one count, a few support
// values, one value per hour).
//
// COMPONENTS
// Reused: TvShell/SlideHeader, KpiTile (title, value, unit, band), StatTile (title, value, status,
//   statusText, fit), ChartCard, HourlyBarChart, format helpers.
// Changed: FactCard, new option so the detail always sits on its own line under the value in the
//   stacked layout (prop `detailBelow`, off by default so other slides do not move). Reason: in a 448 px
//   card "10:42 min 5.6 units/h" wraps only sometimes; one fixed line order reads the same in every
//   scenario. Story and Docs line for the option, Changelog line.
// New: none. A shared time formatter "m:ss min / h:mm h" goes in src/utils/format (formatStepTime),
//   also used by Discrete station.
// Types: no data change.
//
// SCENARIOS (first pass)
// 1. Base "On pace": Cell Module Assembly Line, 34 units, band positive "On pace"; OEE 93.3%, footer
//    positive "Above target 80%"; cycle time 10:42 min, 5.6 units/h; quality 98.5%, 1 reworked; 8 slots
//    from 2 AM, 6 finished hours of 5 to 6, 8 AM in progress (1), 9 AM future.
// 2. Negative "Behind pace": long location name, 18 units, band negative "Behind pace"; OEE 61.4%,
//    footer negative "Below target 80%"; cycle time 21:05 min, 2.9 units/h; quality 91.2%, 3 reworked;
//    one finished hour at 0.
// Later, after approval: no OEE target (band warning "No OEE target set", OEE footer "No target set"
// neutral); OEE equal to target ("On target 80%", band positive); OEE above 100 (fit step); zero units
// (cycle time "-", no units/h detail, chart zeros); cycle time from one hour ("1:05 h"); 4 digit counts
// ("1,248 units"); 12 hourly slots; plus the general list (loading, stale, error, no shift).
// Edge cases: target with a decimal ("80.5%"); OEE 0 with time elapsed (behind pace); unit singular
// ("1 unit", "1 reworked").
const props = defineProps<{ data: DiscreteLocationData }>()
const d = computed(() => props.data)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// Product rule: OEE at or above the location target is on pace; no tolerance, no amber.
// The distance is compared on the one-decimal values people see, so the words, the numbers and the OEE
// card always agree. Without a target there is no verdict.
const targetText = computed(() => {
  const t = d.value.oeeTarget
  if (t == null) return ''
  return Number.isInteger(t) ? formatPercentTick(t) : formatPercent(t)
})
const gap = computed(() => (d.value.oeeTarget == null ? null : Math.round((d.value.oee - d.value.oeeTarget) * 10) / 10))
const pace = computed<{ status: FillStatus; text: string }>(() => {
  if (gap.value == null) return { status: 'warning', text: 'No OEE target set' }
  return gap.value >= 0 ? { status: 'positive', text: 'On pace' } : { status: 'negative', text: 'Behind pace' }
})
// OEE card footer (secondary feedback, the quiet look of Shift throughput).
const oeeStatus = computed<{ status?: Status; text: string }>(() => {
  if (gap.value == null) return { text: 'No target set' }
  if (gap.value === 0) return { status: 'positive', text: `On target ${targetText.value}` }
  return gap.value > 0
    ? { status: 'positive', text: `Above target ${targetText.value}` }
    : { status: 'negative', text: `Below target ${targetText.value}` }
})

const unitName = computed(() => (d.value.finished === 1 ? d.value.unit.singular : d.value.unit.plural))

// Cycle time with its unit written ("10:42 min", "1:05 h"); no finished product: "-".
const cycle = computed(() => {
  if (d.value.finished <= 0 || d.value.cycleSeconds <= 0) return '-'
  const t = formatStepTime(d.value.cycleSeconds)
  return `${t.value} ${t.unit}`
})

// Neutral facts: no target exists for either, so no status (status economy).
const facts = computed<Fact[]>(() => [
  {
    label: 'Cycle time',
    value: cycle.value,
    detail: d.value.unitsPerHour > 0 ? `${formatRate(d.value.unitsPerHour)} ${d.value.unit.plural}/h` : undefined,
  },
  {
    label: 'Quality',
    value: formatPercent(d.value.quality),
    detail: `${formatCount(d.value.reworked)} reworked`,
  },
])

// Even gridlines (small counts per hour: 2, 4, 6 instead of every other nice step).
const grid = computed(() => evenGrid(Math.max(...d.value.hourly.map((h) => (h.empty ? 0 : h.value)))))

const chartEl = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(chartEl)
</script>

<template>
  <div class="rz-discrete-location">
    <KpiTile
      class="hero"
      title="Finished this shift"
      :value="formatKpiCount(d.finished)"
      :unit="unitName"
      :band-status="pace.status"
      :band-text="pace.text"
    />
    <StatTile
      class="oee"
      title="OEE"
      :value="formatPercent(d.oee)"
      :status="oeeStatus.status"
      :status-text="oeeStatus.text"
      fit
    />
    <FactCard class="facts" :facts="facts" detail-below />
    <ChartCard class="chart" :title="`${cap(d.unit.plural)} per hour`">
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
  </div>
</template>

<style scoped>
/* Top row 380 px (tile height). Proportion rule: three cards split 1/2, 1/4, 1/4 (2fr 1fr 1fr): the hero keeps
   the largest share, the two secondary cards are equal so their values sit on one baseline. At 1920 the
   content is 1840 px wide with 24 px gaps: 896 + 448 + 448. The chart spans the full width below. */
.rz-discrete-location {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-xl);
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr);
  grid-template-rows: 380px minmax(0, 1fr);
  gap: var(--rz-spacing-md);
}
.chart {
  grid-column: 1 / -1;
}
.chart-area {
  flex: 1;
  min-height: 0;
}
</style>
