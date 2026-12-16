<script setup lang="ts">
import { computed, ref } from 'vue'
import ChartCard from '../../components/card/ChartCard.vue'
import HourlyBarChart from '../../components/data-viz/HourlyBarChart.vue'
import { useElementSize } from '../../utils/useElementSize'
import { formatCount, formatRate } from '../../utils/format'
import type { UnitsManHourData } from './types'

// Round 5 (user feedback): the card title is the measure only, in the container title role (chart-title, 36 px semibold):
// "Cases per man hour (the data's unit word)". The verdict ("5 of 6 hours on target") moves to the right of the card header as a quiet neutral line
// (count in text/primary, the rest in text/secondary) on the same baseline. It stays neutral even when hours are
// below target: the below-target bars and their icons carry the exception, so the verdict does not repeat the color.
// Overrides the title text in the plan below.
// Design plan (round 3: redesign from the code facts in docs/agent/source-notes/units-man-hour.md)
//
// QUESTION
// Was labor productivity on target each hour? (guide: "Is labor productivity on target each hour?",
// kept. In the data "labor productivity" is units per scheduled man hour against the hour's own
// target rate, so the viewer reads it hour by hour: which hours did the crew make enough per person.)
//
// ---------------------------------------------------------------------------------------------
// UNDERSTANDING
// Data (field: source):
// - location, unit name (cases, bottles): shell title and capture "Line 1 Units/Man Hour"; unit from
//   the location (source note, Calculations 2). Today no unit is on screen (source note, Edge cases).
// - Per hour (same summary call as Hourly counts, source note Data fields):
//   - unitsPerManHour = outCount / manHours (server; 0 when manHours is 0). outCount is in the
//     location unit, quality units lost removed.
//   - manHours = scheduled crew size x time in the hour, summed per run parameter set (a crew change
//     mid-hour is time weighted). It is the PLANNED crew, not people clocked in, and downtime is NOT
//     removed: a stopped line with crew present still burns man hours, so its rate drops.
//   - target rate = offsetTargetQuantity / manHours (client): the units per man hour the crew had to
//     reach for the hour to hit its count target. Planned stops lower it; it changes hour to hour.
//   - isValid: hours with no scheduled time have no bar, no label, no target.
//   - victoryStatus (from OEE, not from the rate): see decision 1.
// - Hours: whole hours in plant time, first hour may be partial, at least 8 slots, at most the last
//   12. The current hour is prorated (units, man hours and target cover the elapsed time only), so
//   its rate compares honestly but it is not finished.
// - Values are small (captures: 6, 9, 10; target about 8 to 14.5). Today labels are whole numbers,
//   which hides 1.4 versus 1.6 (source note, Edge cases).
// - Crew size 0 or missing: manHours 0, rate 0 by the server, target is a division by zero
//   (infinite or NaN). Not confirmed on screen today.
//
// Intent: let the crew and the supervisor see, hour by hour, whether the scheduled crew produced
// enough per person, and spot the hours that fell short (stops with the crew standing by, slow
// running, an overstaffed hour). It is a pattern over the shift, not a single verdict.
//
// Required elements (guide Must show + handoff): units per man hour, per hour; target per hour;
// hours above and below target; partial current hour (handoff scenario). Plus the unit name, so the
// viewer knows what the rate counts (nothing says it today).
//
// ---------------------------------------------------------------------------------------------
// DECISIONS where the code and the guide disagree (logged in docs/agent/questions.md)
// 1. Color. Product: bar color = OEE victoryStatus (green, amber, red). Plan: met or not met by
//    rate >= the hour's target rate. Both use the same manHours, so this is the same test as
//    outCount >= offsetTargetQuantity: identical to Hourly counts and to today's green. Amber versus
//    red (minimum target, not drawn) is dropped, same as the siblings.
// 2. One decimal on every value, target and test (formatRate). Rates of a few units per man hour
//    need the decimal (1.4 vs 1.6); the chart already decides "below" on the value rounded to one
//    decimal, so label and color never disagree.
// 3. Hour with crew size 0 (manHours 0): no rate exists. Drawn as an empty slot (no bar, no label,
//    target broken with null), not as a red 0. A 0 there would blame a crew that was never entered.
//    Left out of the answer count. Whole shift with no crew: open, not in the first pass.
// 4. Current hour: hatched, "Now" tick, neutral, left out of the count (product does not mark it).
//
// ---------------------------------------------------------------------------------------------
// ANSWER (hero)
// The hourly bar chart, full body, in one Chart card. Each finished bar sits above or below its own
// hour's target step, so "each hour" is read bar by bar. The card title is the one-line answer for
// finished hours and names the unit once: "Cases per man hour: 5 of 7 hours on target"
// ("Cases per man hour: first hour in progress" when none is finished). Same title pattern as
// Hourly counts, so the two slides read as one family.
//
// MUST SHOW, mapped
// - Units per man hour, per hour: one bar per valid hour, direct value label above it, one decimal.
// - Target per hour: dashed STEPPED target line (`targets`), one step per hour at the target rate,
//   broken at invalid and no-crew hours, labeled once at its right end ("Target" + latest finished
//   hour's value). Not flat: the capture shows it moving from 8 to 14.5 in four hours.
// - Hours above and below target: below-target finished bars in status negative with the status icon
//   on the value (color is never alone; the bar also sits under its step). On-target bars stay data
//   neutral, no check (status economy). The title counts the met hours.
// - Partial current hour: hatched bar, "Now" tick, prorated target step, no status.
// - Unit: in the card title only ("Cases per man hour"); not repeated on labels or axis.
//
// NOT SHOWN (from the captures or the code)
// - Amber level and OEE color: see decision 1.
// - Man hours, crew size per hour: supporting facts that do not answer "on target"; the bar already
//   carries them. Candidate for later only if plants ask why a target step moved.
// - Units per hour (outCount): Hourly counts owns it; showing both would make two answers.
// - Shift average units per man hour as a hero number (round 1): answers "how is the shift going",
//   not "each hour"; competes with the chart.
// - Legend: direct labels instead (Target caption, Now tick, status icon).
// - Side navigation buttons, shift name and times: app control; the hour ticks show the span.
// - y-axis every 3 units: few ticks, faint gridlines (chart language).
//
// ---------------------------------------------------------------------------------------------
// LAYOUT
// a) Hero number (shift average rate) over a smaller chart: answers a different question.
// b) Chart plus a side list of below-target hours with crew size: repeats the red bars, adds a
//    fact the question does not ask.
// c) Chart alone, full body, answer count and unit in the card title. CHOSEN: the question is a
//    pattern over time against a moving target; the chart answers it directly and gets the width
//    for 8 to 12 bars with one-decimal labels.
// Graphic references: Run Throughput and Shift Throughput (Chart card, shell, hourly chart language).
// Layout reuse: same chart-alone form as Hourly OEE and Hourly counts, because the question has the
// same shape (one value and one target per hour, met or not) and in the product this slide IS the
// Hourly counts view with another value. Content differs: rate unit, one decimal, no-crew hours.
//
// ---------------------------------------------------------------------------------------------
// COMPONENTS
// Reused: TvShell and SlideHeader (shell), ChartCard, HourlyBarChart with `targets` (stepped line),
//   `empty` points (invalid and no-crew hours), `fadeFutureTicks`, `format` = formatRate,
//   `tickFormat` = formatRate or formatCount (axis steps whole numbers when the range allows).
//   `valueCap`: not used in the first pass (no natural ceiling for a rate; one hour far above the
//   rest is a later scenario).
// Not reused: `_shared/HourlyTargetChart.vue` (legend, single flat target). Compose ChartCard +
//   HourlyBarChart directly, as HourlyCounts.vue does; same sheet padding.
// New: none. Data shape changes (types.ts, Builder): replace `targetPerHour: number` with
//   `targets: (number | null)[]` aligned with `hourly`, like HourlyCountsData.
//
// ---------------------------------------------------------------------------------------------
// SCENARIOS (first pass), Light and Dark
// 1. Base, "Partial current hour" (guide handoff): Line 1, unit "Cases", 8-hour shift from 2 PM,
//    crew of 6, rates around 8.0 to 12.5 with targets stepping between 9.5 and 11.0 (a planned break
//    lowers one step), 5 of 7 finished hours on target, one below after a stop, current hour
//    40 minutes in (hatched, prorated rate and step), one future slot.
// 2. Negative, "Down hour with crew present": 12 slots (maximum), long location name, low rates
//    (1.2 to 4.8, decimals matter: one hour at 1.4 against target 1.6), one hour at 0.0 while the
//    crew stood by (below, icon, no bar), a crew change mid-shift that moves the target step, one
//    hour with no crew entered (empty slot, target broken), 3 of 10 finished hours on target, current
//    hour below its step but neutral.
// Later, after approval: whole shift with no crew size, first hour in progress, invalid hour
// mid-shift, one hour far above the rest, OAE mode, loading, error.
const props = defineProps<{ data: UnitsManHourData }>()
const d = computed(() => props.data)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// Finished hours that have a target; the hour in progress and no-crew (empty) hours are left out.
// A rate is met when its one-decimal value reaches the hour's target, the same test the chart uses for color.
const round1 = (n: number) => Math.round(n * 10) / 10
const answer = computed(() => {
  const done = d.value.hourly
    .map((h, i) => ({ h, t: d.value.targets[i] }))
    .filter(({ h, t }, i) => i < d.value.currentHourIndex && !h.empty && t != null)
  const met = done.filter(({ h, t }) => round1(h.value) >= round1(t!)).length
  return { met, total: done.length }
})
// Header (round 5): the card title is the measure only (36 px container title); the verdict is one summary line
// at the right on the same baseline (count in text/primary, the rest in text/secondary). The below-target bars and their icons carry the exception, not the text color.
const title = computed(() => `${cap(d.value.unit.singular)}s per man hour`)
const verdict = computed(() => {
  const { met, total } = answer.value
  return total === 0 ? { value: '', rest: 'First hour in progress' } : { value: `${met} of ${total}`, rest: ` ${total === 1 ? 'hour' : 'hours'} on target` }
})
// Gridlines every whole step (1, 2, 3, 5, 10 units) so the axis never shows 2.5 style steps; about 5 lines cover the data and target.
const gridValues = computed(() => {
  const top = Math.max(...d.value.hourly.map((h) => (h.empty ? 0 : h.value)), ...d.value.targets.filter((t): t is number => t != null))
  const step = [1, 2, 3, 5, 10, 20].find((s) => s >= top / 5) ?? 20
  return Array.from({ length: Math.ceil(top / step) + 1 }, (_, i) => i * step)
})

const chartEl = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(chartEl)
</script>

<template>
  <div class="rz-units-man-hour">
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
          :format="formatRate"
          :grid-values="gridValues"
          :tick-format="formatCount"
          fade-future-ticks
          :width="width"
          :height="height"
        />
      </div>
    </ChartCard>
  </div>
</template>

<style scoped>
/* Same sheet padding as Hourly Counts; the chart card takes the whole body. */
.rz-units-man-hour {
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
