<script setup lang="ts">
import { computed, ref } from 'vue'
import ChartCard from '../../components/card/ChartCard.vue'
import HourlyBarChart from '../../components/data-viz/HourlyBarChart.vue'
import { formatPercent, formatPercentTick } from '../../utils/format'
import { useElementSize } from '../../utils/useElementSize'
import type { HourlyOeeData } from './types'

// Round 5 (user feedback): the card title is the measure only, in the container title role (chart-title, 36 px semibold):
// "OEE per hour". The verdict ("5 of 6 hours on target") moves to the right of the card header as a quiet neutral line
// (count in text/primary, the rest in text/secondary) on the same baseline. It stays neutral even when hours are
// below target: the below-target bars and their icons carry the exception, so the verdict does not repeat the color.
// Overrides the title text in the plan below.
// Design plan (round 3: redesign from the code facts in docs/agent/source-notes/hourly-oee.md)
//
// Question: which hours met the OEE target? (guide, kept. The data is one value per hour against a
// per-hour target, and the viewer wants to know which hours went well and which did not.)
//
// ---------------------------------------------------------------------------------------------
// Understanding
// Data (field: source):
// - location: shell title (capture "Line 22 Hourly OEE").
// - metric: "OEE" or "OAE", enterprise setting targetsAreOAE (source note, Configuration). The
//   product never says which one it shows; we do, in the slide title ("Hourly OEE" or "Hourly OAE").
// - per hour (locationPerformanceSummaries, source note Data fields):
//   - hour start (timePeriod): whole hours in site time; a shift starting 6:15 has a 6 AM hour that
//     covers 6:15 to 7:00 only. Label "6 AM".
//   - value (oee, or oae in OAE mode): 100 x output / units possible at the planned rate in the time
//     that counted. Planned stops are removed, unplanned stops lower it, units lost on quality are
//     removed. Can exceed 100. Null OAE = no bar, no label.
//   - offsetTarget: the target of the hour (product or location target + company offset), blended by
//     quantity when two products ran in the hour, so it CAN change hour to hour.
//   - minimumTarget, edgeUpTarget, victoryStatus (RED, AMBER, GREEN, STAR): see the decision below.
//   - valid: up + down + planned seconds > 0. Invalid hours keep their slot, no bar, no value.
//   - huddle started in the hour (forum huddles): see Not shown.
// - Hour list: at least 8 slots from the shift's first hour (future hours padded empty), at most the
//   last 12 hours. The current hour is OEE of the time so far (recomputed every minute, not a
//   projection).
// - Not in this slide's data as a field: shift OEE (computable from outCount and theoreticalQuantity,
//   but not asked for; see Not shown).
//
// Intent: the bars let the crew and the supervisor see, hour by hour, when the line lost ground
// against its target, so the huddle can talk about those hours (what happened at 10 AM?). It is a
// pattern over the shift, not a single verdict.
//
// Required elements (guide Must show): OEE per hour; target; hours above and below target; current
// hour shown as in progress. Handoff scenarios (guide): an hour above 100%; partial current hour.
//
// ---------------------------------------------------------------------------------------------
// Decisions where the code and the guide disagree
// 1. Three target lines and four statuses (code) versus "target" and "above and below" (guide).
//    Decision: ONE target, the offsetTarget (the line where the product turns an hour green), and
//    TWO hour states: met (value >= target) and not met. Why: the question is binary ("met the
//    target"). The minimum and edge-up lines make the viewer decode three dashed lines to answer a
//    yes or no; amber versus red cannot be read anyway without the minimum line; the star repeats
//    "met" on almost every good hour (KB image: 4 stars on 4 bars), which breaks status economy.
//    With offsets disabled (all targets equal) this is exactly the product rule. Logged.
// 2. Rounding: the product colors on the unrounded value, so "85%" can be red against 85%. We
//    always show one decimal and decide met or not on the value as shown (rounded to one decimal),
//    so label and color never disagree. Difference with the product: at most 0.05 points. Logged.
// 3. Target per hour: the product draws a step line that moves with the product run in each hour.
//    We keep that truth: the target line steps at the hours where it changes and breaks at invalid
//    hours; the label at the right end reads the latest target ("Target 85.0%"). A flat line would be
//    a wrong target for a changeover hour.
// 4. 120% cap (code): kept. Bars above 120% are drawn to 120% and the label shows the real value, so
//    one great hour does not squash the others. The axis keeps gridlines at 50% and 100% and ends at
//    100% or the tallest drawn bar.
// 5. Current hour: the product does not mark it. We hatch it, its tick reads "Now", and its value is
//    neutral (no status, no icon): it is OEE so far, and the hour is not over. It is left out of the
//    answer count.
//
// ---------------------------------------------------------------------------------------------
// Answer (hero): the hourly bar chart, full body, in one Chart card. Its card title is the one-line
// answer for finished hours: "5 of 7 hours on target" ("First hour in progress" when none is
// finished). The chart says which hours; the title says how many, readable from across the room.
//
// Must show, mapped:
// - OEE per hour: one bar per hour, value as a direct label above it (one decimal, "%").
// - Target: dashed target line (text/secondary), step line per hour, labeled at its right end.
// - Hours above and below target: met hours in color/data/neutral, not met hours in
//   status/negative/content with the filled status icon on the value (color is never the only
//   signal). The card title counts the met hours.
// - Current hour in progress: hatched bar, "Now" tick, no status.
//
// Not shown (from the captures or the code), with the reason:
// - Minimum and edge-up lines, amber level and star: see decision 1.
// - Huddle icons above bars: they answer "did we huddle?", not "did the hour meet target"; huddles
//   belong to the Scoreboard. A red or black forum icon over a bar would read as a status.
// - Shift OEE as a large number (Claude idea, audit "best probable display"): it answers "how is the
//   shift going" (Shift dashboard), and as a hero it would compete with the answer. Kept out as in
//   round 2 (questions.md).
// - Legend: every state has a direct label (icon on not met, "Now" tick on the current hour, caption
//   on the target line). Change from round 2.
// - Shift name and times: the hour ticks show the span. Side navigation buttons: app control.
// - y-axis ticks every 20: two gridlines (50%, 100%) are enough for a percent scale.
//
// ---------------------------------------------------------------------------------------------
// Layout
// Options:
// a) Chart alone, full body, answer count as the card title. CHOSEN: the question is a pattern over
//    time, so the chart is the answer and gets all the width (8 to 12 bars at a readable size).
// b) KPI tile with the count on the left, chart on the right (Run Throughput shape): the count is a
//    summary, not a value with its own status; a tile splits attention and takes 30% of the width
//    from the bars.
// c) Shift OEE hero above the chart: answers a different question (see Not shown).
// Graphic references: Run Throughput and Shift Throughput for the Chart card, hourly bar chart
// language (neutral bars, red plus icon below target, dashed labeled target, hatched current hour)
// and shell. No layout reuse from another slide; the form comes from this slide's own question (it
// is the same form as round 2 of this slide).
// Empty slots: future hours of the shift stay as empty slots (product behavior, minimum 8), so the
// viewer sees how much of the shift is left. Invalid hours inside the shift are empty slots too.
//
// ---------------------------------------------------------------------------------------------
// Components
// Reused: TvShell and SlideHeader through slideRender (title from metric: "Hourly OEE" or "Hourly
// OAE"), Chart card, Hourly bar chart, Status icon (inside the chart).
// Changed (extension, no new component): Hourly bar chart
// - optional per-hour targets (`targets?: (number | null)[]`), drawn as a step line broken at null;
//   the right-end label shows the last non-null target. The single `target` prop keeps working, so
//   Run Throughput, Shift Throughput, Hourly counts and Units/man hour render unchanged.
// - optional value cap (`valueCap?: number`, 120 here): bar height capped, label shows the real value.
// - empty slots for invalid hours (value null: no bar, no label, tick kept).
// Not reused: `_shared/HourlyTargetChart.vue`. It carries the legend and a single target; changing it
// would change Hourly counts and Units/man hour, which are not being redesigned now. HourlyOee
// composes Chart card + Hourly bar chart directly; the title count logic moves here.
// Data shape (types.ts, Builder): location, metric ('OEE' | 'OAE'), hours: { hour, value | null,
// target | null }[], currentHourIndex.
//
// ---------------------------------------------------------------------------------------------
// Scenarios for the first pass (slide with a target: Positive and Negative), Light and Dark:
// - Positive (base): Line 22, target 85%, 9 hours of a 10-hour shift, 6 of 8 finished hours met,
//   one hour above 100% (104.6%), the current hour hatched at a partial value, one future slot.
// - Negative: long location name, target 85% with a product change that steps the target to 80%
//   at one hour, 2 of 7 finished hours met (a run of red hours mid-shift, one at 0.0%), current hour
//   below target shown neutral and hatched.
// Later (after approval): first hour in progress, shift with an invalid hour inside, 12-hour shift,
// an hour above 120%, OAE mode, an hour with no planned rate (value 0, target 0), loading, error.
const props = defineProps<{ data: HourlyOeeData }>()
const d = computed(() => props.data)

// Met or not is decided on the value as shown (one decimal), like the chart colors the bars.
const round1 = (n: number) => Math.round(n * 10) / 10
const points = computed(() =>
  d.value.hours.map((h) => ({ hour: h.hour, value: h.value ?? 0, empty: h.value == null })),
)
const targets = computed(() => d.value.hours.map((h) => h.target))

// Answer: finished hours that had a value and a target; the hour in progress is left out.
const answer = computed(() => {
  const done = d.value.hours.filter((h, i) => i < d.value.currentHourIndex && h.value != null && h.target != null)
  const met = done.filter((h) => round1(h.value!) >= round1(h.target!)).length
  return { met, total: done.length }
})
// Header (round 5): the card title is the measure only (36 px container title); the verdict is one summary line
// at the right on the same baseline (count in text/primary, the rest in text/secondary). The below-target bars and their icons carry the exception, not the text color.
const title = 'OEE per hour'
const verdict = computed(() => {
  const { met, total } = answer.value
  return total === 0 ? { value: '', rest: 'First hour in progress' } : { value: `${met} of ${total}`, rest: ` ${total === 1 ? 'hour' : 'hours'} on target` }
})

const chartEl = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(chartEl)
</script>

<template>
  <div class="rz-hourly-oee">
    <ChartCard class="chart" :title="title">
      <template #actions>
        <p class="summary"><span v-if="verdict.value" class="summary-value">{{ verdict.value }}</span>{{ verdict.rest }}</p>
      </template>
      <div ref="chartEl" class="chart-area">
        <HourlyBarChart
          v-if="width && height"
          :points="points"
          :targets="targets"
          :current-index="d.currentHourIndex"
          :value-cap="120"
          :grid-values="[50, 100]"
          :format="formatPercent"
          :tick-format="formatPercentTick"
          :width="width"
          :height="height"
        />
      </div>
    </ChartCard>
  </div>
</template>

<style scoped>
/* Same sheet padding as the other chart slides; the chart card takes the whole body. */
.rz-hourly-oee {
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
/* Container summary (one line, right side of the header): the rest in text/secondary body, the value in text/primary. */
.summary {
  margin: 0;
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
.summary-value {
  font: var(--rz-tv-type-card-title);
  color: var(--rz-color-text-primary);
}
.chart-area {
  flex: 1;
  min-height: 0;
}
</style>
