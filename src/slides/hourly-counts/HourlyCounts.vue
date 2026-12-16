<script setup lang="ts">
import { computed, ref } from 'vue'
import ChartCard from '../../components/card/ChartCard.vue'
import HourlyBarChart from '../../components/data-viz/HourlyBarChart.vue'
import { useElementSize } from '../../utils/useElementSize'
import type { HourlyCountsData } from './types'

// Round 5 (user feedback): the card title is the measure only, in the container title role (chart-title, 36 px semibold):
// "Cases per hour (the data's unit word)". The verdict ("5 of 6 hours on target") moves to the right of the card header as a quiet neutral line
// (count in text/primary, the rest in text/secondary) on the same baseline. It stays neutral even when hours are
// below target: the below-target bars and their icons carry the exception, so the verdict does not repeat the color.
// Overrides the title text in the plan below.
// Design plan (round 3, redesign).
//
// QUESTION
// Which hours met the count target? (guide, kept)
//
// UNDERSTANDING
// Data (source note docs/agent/source-notes/hourly-counts.md, guide, KB hourly-counts-1.png, captures):
// - Per hour: outCount (units made in the hour, location unit, quality units lost taken off),
//   offsetTargetQuantity (units needed to be on target in that hour; planned downtime already removed,
//   so it changes hour to hour), isValid (hours with no scheduled time have no bar and no target),
//   hour start (whole hours, plant clock; the first hour of a 6:15 shift covers 6:15 to 7:00).
// - Current hour: outCount and its target both cover only the elapsed minutes (prorated together).
// - Location unit name (cases, bottles). 8 hour slots minimum, last 12 maximum.
// - Also exists, not needed: victoryStatus (from OEE), minimum and edge-up targets, reportingOutCount.
// Intent: let the crew see, hour by hour, whether the line made enough units, and spot the hours
//   that fell short (when to look for the stop or slowdown).
// Required elements (guide "must show"): count per hour; target per hour; hours above and below
//   target; current hour shown as in progress. Plus the unit name (the source note: no slide says
//   what is counted today).
//
// ANSWER (hero)
// The hourly bar chart, full body, in one Chart card. Each finished bar sits above or below its own
// hour's target step, so "which hours" is read bar by bar. The card title states the count of the
// answer and names the unit: "Cases per hour: 5 of 7 hours on target" (finished hours only).
//
// MUST SHOW, mapped
// - Count per hour: one bar per valid hour, value as a direct label above it (whole numbers with
//   thousands separators; two decimals only below 1, as today).
// - Target per hour: a STEPPED dashed target line, one step per hour at offsetTargetQuantity, broken
//   at invalid hours. Labeled once at its right end ("Target" over the latest finished hour's value).
//   Not a flat line: planned stops and the partial first hour lower the target, and a flat line would
//   mark those hours wrongly.
// - Hours above and below target: below-target finished bars in status negative with the status
//   icon on their value (color never alone; the bar also sits under its step). On-target bars stay
//   data neutral, no check (status economy).
// - Current hour in progress: hatched bar, "Now" tick, its target step drawn at the prorated value so
//   the bar compares honestly with the time so far. Not colored, not counted in the title.
// - Unit: in the card title only, once.
//
// DECISION, code versus guide: today the bar color follows the hour's OEE status (green, amber, red).
// The question is "met the count target?", which is yes or no against the drawn line. Color here is
// derived from outCount >= offsetTargetQuantity (the same test as OEE >= target, so it agrees with
// today's green). Amber versus red (the minimum target) is dropped: it is not drawn, cannot be read,
// and does not answer this question. Logged in docs/agent/questions.md.
//
// NOT SHOWN
// - Legend (old round): direct labels already say it (Target label, Now tick, status icon).
// - Minimum and edge-up targets, star level: not part of "met the target"; Hourly OEE owns them.
// - Shift total, gap, hours-on-target tile, StatusBand: no single main KPI here; Shift Throughput
//   answers "how many this shift". The answer count lives in the title.
// - Shift name and times: the hour ticks show the span.
// - OEE per hour: other slide (Hourly OEE).
//
// LAYOUT
// a) Hero number (hours on target) over a smaller chart: the number only says how many, not which.
// b) Chart plus a side list of hours below target: repeats what the red bars already show.
// c) Chart alone, full body, answer in the card title. CHOSEN: "which hours" is a pattern over time,
//    and the chart answers it directly with the most room for 12 bars and 35 px-class labels.
// Graphic references: Run Throughput and Shift Throughput hourly chart (chart language, ChartCard
// finish). Layout reuse: same chart-alone form as the Hourly OEE and Units/Man Hour rounds, because
// they ask the same question (which hours met target) over the same data shape (one value and one
// target per hour). Not copied for its own sake.
//
// COMPONENTS
// Reused: TvShell/SlideHeader (shell), ChartCard, HourlyBarChart.
// Extended, not new: HourlyBarChart gets an optional per-hour target (for example
//   `targets?: (number | null)[]`, null breaks the line); the flat `target` keeps working for Hourly
//   OEE and the approved slides. Below-target test uses the hour's own target. Shared with Units/Man
//   Hour (same view in the product). Coordinate with the Hourly OEE work before editing the chart.
// Not used here: the legend in _shared/HourlyTargetChart.vue (direct labels instead). If the shared
//   body keeps the legend for Hourly OEE, this slide composes ChartCard + HourlyBarChart directly.
// New: none.
//
// SCENARIOS (first pass)
// 1. Base, "Partial current hour": 8 hour shift starting 6:00, 6 finished hours (5 on target, 1 below
//    after an unplanned stop), the 10 AM hour with a lower target step for a planned 20 min break and
//    still on target, current hour 40 minutes in (hatched, prorated bar and step). Unit "Cases",
//    values around 1,200 to 1,500 per hour.
// 2. Extreme, "Long shift, bad hours": 12 slots (maximum), shift starting 6:15 (short first hour with
//    a small target), one hour at 0 (label "0", no bar, below target with icon), three more hours below
//    target, values above 10,000 (thousands separators, label width at 12 bars), long location name.
// Later, after approval: no planned rate (target 0), invalid hours mid-shift, first hour in progress.
const props = defineProps<{ data: HourlyCountsData }>()
const d = computed(() => props.data)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// Finished hours that have a target; the hour in progress is left out. Counts compare whole units.
const answer = computed(() => {
  const done = d.value.hourly.filter((h, i) => i < d.value.currentHourIndex && !h.empty && d.value.targets[i] != null)
  const met = done.filter((h) => h.value >= d.value.targets[d.value.hourly.indexOf(h)]!).length
  return { met, total: done.length }
})
// Header (round 5): the card title is the measure only (36 px container title); the verdict is one summary line
// at the right on the same baseline (count in text/primary, the rest in text/secondary). The below-target bars and their icons carry the exception, not the text color.
const title = computed(() => `${cap(d.value.unit.plural)} per hour`)
const verdict = computed(() => {
  const { met, total } = answer.value
  return total === 0 ? { value: '', rest: 'First hour in progress' } : { value: `${met} of ${total}`, rest: ` ${total === 1 ? 'hour' : 'hours'} on target` }
})

const chartEl = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(chartEl)
</script>

<template>
  <div class="rz-hourly-counts">
    <ChartCard class="chart" :title="title">
      <template #actions>
        <p class="summary"><span v-if="verdict.value" class="summary-value">{{ verdict.value }}</span>{{ verdict.rest }}</p>
      </template>
      <div ref="chartEl" class="chart-area">
        <HourlyBarChart
          v-if="width && height"
          :points="d.hourly"
          :targets="d.targets"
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
/* Same sheet padding as Hourly OEE; the chart card takes the whole body. */
.rz-hourly-counts {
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
