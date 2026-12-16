<script setup lang="ts">
import { computed, ref } from 'vue'
import ChartCard from '../../components/card/ChartCard.vue'
import LineChart, { type RefLine } from '../../components/data-viz/LineChart.vue'
import { useElementSize } from '../../utils/useElementSize'
import StatusValue from '../../components/status/StatusValue.vue'
import { findPeriods, plannedRateByIndex, recentRate } from './periods'
import type { CountsData } from './types'

// Design plan (round 3: redesign from the code facts in docs/agent/source-notes/counts.md)
//
// Round 3.2 (user feedback; overrides round 3.1 and the text below where they differ):
// A. One unit on the whole slide: the LOCATION unit of measure, never the product unit.
//    - Why: every number on the slide is already in the location unit. Counts are summed as
//      locationValue (source note, Calculations 1) and the planned rate is converted from the product
//      unit into the location unit before it is drawn (Calculations 5). The product unit never
//      reaches the chart, so naming it would add a second unit the data does not show.
//    - Name source: location.unitOfMeasure name (same field Pareto uses in its labels). Not the
//      reporting unit (location.reportingUnitOfMeasure): Discrete location shows that mixing the two
//      gives a caption in one unit over a number in the other.
//    - Card title: "<Location unit, plural, sentence case> per minute", e.g. "Cases per minute". The
//      built slide shows only "Cases" today: that bare noun is what read as "the product unit?".
//      Adding "per minute" makes it the measure of the axis, not a product label.
//    - Generic or missing unit name (empty, "unit", "each", "EA"): title "Units per minute". Never
//      show an abbreviation or a raw code.
//    - Current value "7.6/min" and caption "Planned 7.5": numbers plus "/min" only, no unit name. They
//      sit inside the card whose title names the unit, so the unit is said once and both read in it.
//      Y axis ticks stay plain numbers. No "Cases" anywhere else (no axis title, no legend).
//    - Known edge (product, not ours): if the unit conversion fails, the product draws the
//      unconverted planned rate (source note, Calculations 5). The TV payload cannot detect it; logged.
// B. Builder instructions (visual feedback, values are the Builder's call, tokens only):
//    1. Card header too small: set the ChartCard title in a larger existing --rz-tv-type-* role
//       (no new size).
//    2. Test a thinner production line (below the current 5) so close peaks do not merge; keep the
//       one that keeps adjacent one-minute peaks separate at 720 minutes.
//    3. Planned rate line must stand out more against the line and the area tint: higher-contrast
//       token than text/secondary, still dashed and still neutral (not a status color). Check Light
//       and Dark.
// C. Question refined for the guide (logged in questions.md): "Is the line holding its planned rate
//    through the shift, and where did it stop or slow down?" Same intent (steady rate), now naming
//    the comparison the chart makes and the periods it marks.
//
// Round 3.1 changes after review round 1 (these override the text below where they differ):
// 1. Current rate added as the one answer value. In the ChartCard header, right side (actions slot):
//    the existing StatusValue: "7.2/min" with "Planned 7.5" as its second line and the status icon.
//    Value = average of the last 5 full minutes (not the minute in progress), so one noisy minute
//    does not flip it; caption "5-min average" says what it is. It is the only primary status on the
//    slide. Status from the same rule as the bands at the right edge: open stop = negative (value 0,
//    "Stopped"); open slowdown = warning; otherwise positive. Bands stay secondary (negative and
//    warning only). Why: steadiness is the shape, but the floor needs one value read in 5 s, and
//    "is it holding the rate now" is the part they act on. The card title becomes the measure only
//    ("Cases per minute" stays the single unit label; the value shows "/min" without the unit name).
// 2. Stop rule: every run of 1 or more minutes at 0 is a stop and gets a negative band, so every drop
//    to 0 is marked and none is unexplained. Label (icon + "Stop 4m") only on stops of 3 minutes or
//    more and on an open stop; shorter stops are a band without label (the drop to 0 is the shape
//    signal, the tint marks it). Slowdown rule unchanged (5+ minutes below 80% of planned rate).
//    Mock: realistic, at most 2 or 3 one-minute stops per story, small variance around plan.
//
// Question (round 3.2): is the line holding its planned rate through the shift, and where did it
// stop or slow down? Guide's "steady rate" intent kept; the guide wording only partly matched (code
// check): the chart compares to the planned rate and marks stops, slowdowns and the current rate.
//
// ---------------------------------------------------------------------------------------------
// Understanding
// Data (field: source):
// - location: shell title (capture "Line 22 Counts").
// - unit (singular, plural): the location unit of measure (source note, Data fields). The product
//   shows no unit; we name it once.
// - trend: one point per minute, shift start to now, value = units counted in that minute, in the
//   location unit (server fills empty minutes with 0). Not smoothed (source note, Calculations 1-3).
//   Shifts over 24 h: last 24 h only.
// - runs: per run of the shift (current and completed, not scheduled): start, end (or now), planned
//   rate per minute (currentStandardRatePerMin, converted to the location unit). Source note 5, 7.
// - Which count: single OUT sensor = out; dual IN_OUT = the IN sensor; manual = manual value. The TV
//   payload does not say which mode the location uses (logged in questions.md).
// - Captures: KB (axis 0 to 100, flat gray line at 100, a slowdown to 60 and a one-minute drop to 0);
//   Line 1 (axis 0 to 8, three runs with planned rates 8, about 7.6 and 7.4, many one-minute drops
//   to 0, three slowdowns to about 4.7). These confirm per-minute values and the stepped planned rate.
//
// Intent: the crew and supervisor see whether output held at the planned rate through the shift, and
// where it broke (stops, slowdowns), so they can ask what happened at those times. Not "how many"
// (Hourly counts, Throughput) and not "how fast now against pace" (Run speed).
//
// Required elements (guide Must show): count rate over time; target rate; stops and slowdowns.
//
// Code against guide, decided with the question in mind:
// - "Target rate": the only target in the data is each run's PLANNED rate, not the pace (Run speed
//   uses planned rate x target percent). Labeled "Planned rate", never "Target" or "Pace", so it is
//   not confused with the other slides' targets.
// - "Stops and slowdowns": the product does not mark them. We derive them from the counts (rule
//   below), because they are exactly the unsteady parts the question asks about. Our rule, not a
//   product rule: thresholds live in one constants block and are logged in questions.md.
// - "Current rate as a number" (guide Claude idea, audit idea): not shown. One minute's count is
//   noisy, "now" is Run speed's question, and an ongoing stop is already marked at the right edge.
//
// ---------------------------------------------------------------------------------------------
// Answer (hero): the per-minute line across the full body, with the planned rate as a stepped
// dashed line and the unsteady periods marked on it. A steady shift reads as a line hugging the
// dashed line with no marks; an unsteady one shows red and amber periods first. That is the answer
// in one glance, so the chart is the hero and there is nothing else on the slide.
//
// Stop and slowdown rule (design defaults, logged):
// - Stop: 2 or more consecutive minutes at 0. Band negative, icon + "Stop 12m".
// - Slowdown: 5 or more consecutive minutes above 0 and below 80% of that minute's planned rate.
//   Band warning, icon + "Slow 8m". Minutes with no planned rate (between runs) never count as slow.
// - Single-minute drops stay visible on the line but unmarked: they are sensor-minute noise in both
//   captures, and marking them would bury the real stops.
// - A period still open at the last minute reaches the right edge; its label is the elapsed time so
//   far (scenario "line stopped right now"). No Run status badge: run state is not in this data.
// - Zero minutes during planned breaks also read as stops: the data cannot tell them apart (logged).
//
// Must show, mapped:
// - Count rate over time: the line (data/neutral, light area tint), one point per minute.
// - Target rate: dashed text/secondary planned rate line, one segment per run over that run's time,
//   gap between runs. Current run labeled at the right end ("Planned rate" / "7.5"). Earlier runs
//   with a different rate get their value as a small label at the segment's start (axis style), so a
//   rate change is readable. Carry-over runs clip at the left edge.
// - Stops and slowdowns: tinted bands (LineChart PeriodBand) with status icon and a short label.
//
// Labels:
// - Card title: "Cases per minute" (location unit plural, sentence case; "Units per minute" when the
//   unit is generic or missing, see 3.2 A). The only label naming the measure and the only unit on
//   the slide; the product has none and "Counts" in the slide title does not say "per minute".
// - Y axis ticks plain numbers; x axis hour labels (formatHour). No legend: the planned rate is
//   labeled directly and each band says "Stop" or "Slow".
//
// Status economy: only the bands carry status (negative, warning). A steady shift shows no green and
// no check: steady is the expected state, neutral. No status band (no single KPI with a target here).
//
// Not shown (from the captures and earlier rounds):
// - Dense solid area fill (product): a full block hides the line shape; kept as a light tint only.
// - 0 to 100 style unlabeled axis and many time labels: fewer, larger ticks (LineChart defaults).
// - Current rate number, units this shift, stop minutes tile, stop tally in the header: none answers
//   "steady" better than the marked line, and each would repeat the bands.
// - Run status badge (round 2): run state is not part of this data; the open stop band says it.
// - Run or product names on the segments: the question is about rate, not which product.
//
// Layout options:
// a) Current rate hero over a smaller chart: a single number cannot say "steady" (rejected).
// b) Chart plus a side list of stops and slowdowns: repeats the bands, steals width from the time
//    axis that carries the answer (rejected).
// c) One chart card, full body, marked periods on the line. Chosen: steadiness is a pattern over
//    time and needs every pixel of width (up to 720 minutes on about 1,700 px).
// Graphic references: Run throughput and Run speed for the shell, ChartCard style and chart
// language (faint axis, dashed text/secondary target line with right-end label, data/neutral).
// No layout reuse: no approved slide shows a single time series as its whole answer.
//
// Components:
// - Reused: ChartCard (title only, no actions), LineChart (points, area, bands, format).
// - Extended, not new: LineChart reference lines get an optional range (from, to point index) so a
//   planned rate can be drawn per run as segments, with an optional start label. Default stays full
//   width, so X-Bar R and other users do not change. Needs a DataViz story and a Changelog line.
// - Not used: RunStatusBadge, StatusBand, KpiTile, StatTile.
//
// Scenarios (target rate exists: Positive and Negative):
// - Positive: 8 h shift, about 7 h elapsed, cases. Two runs (planned 8.0 then 7.5 per minute, the
//   step mid-shift: guide scenario "target rate changes during the shift"). Line close to the planned
//   rate, a few one-minute drops (unmarked), one short stop (Stop 4m). Reads as steady.
// - Negative: same shift, one long name location. One slowdown (Slow 18m) and one earlier stop, then
//   the line at 0 for the last 14 minutes: open stop band at the right edge "Stop 14m" (guide
//   scenario "line stopped right now").
// Later (after approval): no counts yet ("No data" empty state), shift just started (1 or 2 points),
// no planned rate (runs list failed or rate 0: no dashed line, no slowdowns), 24 h shift, very large
// rates (axis format), many stops (label collisions), Dark.
const props = defineProps<{ data: CountsData }>()
const d = computed(() => props.data)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
// Location unit plural + "per minute"; a generic or missing unit name reads "Units per minute".
const GENERIC = ['', 'unit', 'units', 'each', 'ea']
const title = computed(() => {
  const name = d.value.unit.plural.trim()
  return `${GENERIC.includes(name.toLowerCase()) ? 'Units' : cap(name)} per minute`
})

const START = computed(() => d.value.trend[0]?.t.getTime() ?? 0)
const last = computed(() => d.value.trend.length - 1)
const minuteIndex = (t: Date) => Math.round((t.getTime() - START.value) / 60_000)

const bands = computed(() => {
  const values = d.value.trend.map((p) => p.value)
  return findPeriods(values, plannedRateByIndex(START.value, values.length, d.value.runs))
})

// One dashed segment per run over its own time. The current run (open, or the last) carries the
// right-end caption (the step down or up is visible in the dashed line itself).
const lines = computed<RefLine[]>(() => {
  const runs = d.value.runs.filter((r) => r.plannedRate > 0)
  return runs.map((r, k) => ({
    value: r.plannedRate,
    label: k === runs.length - 1 ? 'Planned rate' : '',
    emphasis: true,
    from: Math.max(0, minuteIndex(r.start)),
    to: Math.min(last.value, r.end ? minuteIndex(r.end) : last.value),
  }))
})
// Up to one decimal, no trailing zero: axis ticks read 0, 2, 4 and the planned rate 7.5 or 8.
const rate = (n: number, min = 0) => new Intl.NumberFormat('en-US', { minimumFractionDigits: min, maximumFractionDigits: 1 }).format(n)

// Whole-unit ticks (0, 2, 4...) so no tick lands between counts or on top of the planned rate.
const tickStep = computed(() => {
  const max = Math.max(1, ...d.value.trend.map((p) => p.value), ...d.value.runs.map((r) => r.plannedRate))
  const mag = Math.pow(10, Math.floor(Math.log10(max / 5)))
  return Math.max(1, [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= max / 5) ?? mag)
})

// The one answer value: mean of the last 5 complete minutes, with the status of the open period at the right edge.
const current = computed(() => {
  const values = d.value.trend.map((p) => p.value)
  const open = bands.value.find((b) => b.to === values.length - 1)
  const planned = d.value.runs[d.value.runs.length - 1]?.plannedRate
  const status: 'positive' | 'warning' | 'negative' = open?.status ?? 'positive'
  return {
    status,
    text: open?.status === 'negative' ? 'Stopped' : `${rate(Math.round(recentRate(values) * 10) / 10, 1)}/min`,
    caption: `5-min average${planned ? ` · Planned ${rate(planned, 1)}` : ''}`,
  }
})

const chartEl = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(chartEl)
</script>

<template>
  <div class="rz-counts">
    <ChartCard class="chart" :title="title">
      <template #actions>
        <p class="current">
          <StatusValue :status="current.status" :text="current.text" />
          <span class="caption">{{ current.caption }}</span>
        </p>
      </template>
      <div ref="chartEl" class="chart-area">
        <LineChart
          v-if="width && height"
          :points="d.trend"
          :lines="lines"
          :bands="bands"
          :format="(n) => rate(n)"
          area
          fade-area
          :line-width="4"
          :tick-step="tickStep"
          :width="width"
          :height="height"
        />
      </div>
    </ChartCard>
  </div>
</template>

<style scoped>
/* Same sheet padding as Hourly counts; the chart card takes the whole body. */
.rz-counts {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-xl);
  display: flex;
}
.chart {
  flex: 1;
  min-width: 0;
  min-height: 0;
}
/* Container summary, one line: the value (StatusValue) first, the rest in text/secondary body. */
.current {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-sm);
  /* Optical correction: the title and this line share a baseline; the status icon makes the line sit 4 px high. */
  transform: translateY(var(--rz-spacing-3xs));
  margin: 0;
  white-space: nowrap;
}
.caption {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.chart-area {
  flex: 1;
  min-height: 0;
}
</style>
