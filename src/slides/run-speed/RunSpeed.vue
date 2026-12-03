<script setup lang="ts">
import { computed } from 'vue'
import ChartCard from '../../components/card/ChartCard.vue'
import FactCard, { type Fact } from '../../components/card/FactCard.vue'
import KpiTile from '../../components/card/KpiTile.vue'
import RaceTrack from '../../components/data-viz/RaceTrack.vue'
import SpeedGauge from '../../components/data-viz/SpeedGauge.vue'
import type { FillStatus, Status } from '../../components/status/status'
import { formatCount, formatDayPart, formatDuration } from '../../utils/format'
import type { RunSpeedData } from './types'

// Design plan (round 6: pace line under the hero value and the three-line time column, after the
// round 3 review. Round 5: re-arrangement and the facts from the product code in
// docs/agent/source-notes/run-speed.md and run-speed-how-it-works.md)
//
// Question: is the line running fast enough right now, and is the run ahead or behind pace?
// (Guide: "Is the run ahead or behind, and when will it finish?" The user made speed the hero, since
// the slide is Run Speed and speed is what the crew can change now. Ahead/behind stays a direct
// answer on the track, and "when will it finish" is the time left at pace, at the finish line.
// Source note check: partly matches; the product gives a time left at pace, not a time of day.)
//
// ---------------------------------------------------------------------------------------------
// Understanding
// Data (field: product source; code facts verified by the coordinator):
// - location: shell title.
// - sku, product: run name (runId, SKU and product joined in the product). Often repeats the SKU.
// - startedAt: run start time.
// - speed (/min): units in the last complete minute, in the run unit. Updates about once a minute.
// - paceRate (/min): planned (standard) rate x the run target percent (product or location target
//   plus the company offset) x 0.01. KB: planned 100/min at 74% = 74/min. NOT the planned rate and
//   NOT the on schedule rate. This settles the open question of rounds 3 and 4.
// - unitsAhead (signed): produced - min(plannedTotal, paceRate x theoretical minutes). Theoretical
//   minutes = run time minus planned downtime; unplanned downtime counts against the run.
// - ghost position: min(plannedTotal, paceRate x theoretical minutes) = produced - unitsAhead.
// - produced, plannedTotal, unit: "16,392 of 48,000 pouches". Counts can be decimal (rounded here).
// - etaMinutes: (plannedTotal - produced) / paceRate. A DURATION at pace, not a clock time and not
//   at the current speed. Empty only when the run is complete.
// - runAverage (/min): produced / theoretical minutes.
// - plannedRate (/min): the standard rate of the run's parameter set.
// - onScheduleRate (/min): rate needed from now to the scheduled end (wall clock), capped at the
//   planned rate. Past the scheduled end the product reads "Schedule overrun"; when complete, "Run
//   complete".
// - unplannedDowntimeMinutes: shown only when > 0.
// Product behavior we change on purpose: the product has no tolerance (green when speed >= pace, red
// otherwise; the car green when progress >= pace progress) and shows "0 Behind" in red exactly on
// schedule. Our tolerances below are our own design choice on top of that rule: they stop the hero
// and the car from flickering red or green on a one-unit or one-minute wobble, and they remove the
// "0 behind" red. Kept from round 4.
// Edge cases from the code: no active run = the slide is skipped (no empty state to design); an
// active clock (stop or planned event) covers the slide with the product's countdown (out of scope
// here); run complete = no pill, car at the finish, no time left.
//
// Intent: the track is a race against the schedule. The colored car against the grey ghost tells the
// crew at a glance if the run is ahead or behind; the finish line and its time left tell them when
// the run ends at pace (changeover, staffing, end of shift). The gauge tells them whether they are
// gaining or losing ground right now, the one thing they can act on.
//
// Required elements (guide Must show + user decisions): current speed against pace (hero); units
// ahead or behind pace; time left (at the finish line); completed of planned; product; the race track
// with both cars; facts: run average, planned rate with on schedule rate, unplanned downtime; started.
//
// ---------------------------------------------------------------------------------------------
// Design critique (design:design-critique), status model (round 4, still valid)
// - Merge speed and units ahead in one KPI: rejected (two units, two time frames, one status cannot
//   be honest when they disagree).
// - Units ahead rides on the actual car as a soft tinted pill: smaller than the hero, and the track
//   is one element with one status.
// - Status economy (docs/agent/system-rules.md): the gauge tile owns the only primary feedback
//   (Status band). The track is a separate element answering a separate question (position since the
//   start), so its one secondary status sits on the car. Relaxed for the car only, by the user's
//   decision that the race is core information.
// - On pace color (user decision): color/data/neutral (--rz-color-data-neutral), the charts' neutral
//   blue. Dash icon and "On pace" label stay.
// - Pace mark (user decision): red with a red arc when below pace; on the green fill at or above pace
//   it uses status/positive/on-fill. Band label and icon remain.
// - Disagree case (ahead overall, slower now): both statuses shown as they are. The code confirms the
//   product does the same (speed is the last minute, the car is the whole run).
//
// Pace label (user point 6, moved in round 6). The pace is shown as "Pace 74/min", no longer on the
// ring (it collided with the hero value) but as a small line under the hero value, introduced by a
// glyph that copies the notch on the arc. The notch stays on the arc, without text.
// - It is the exact value where the arc and the band flip from green to red, so the mark needs its
//   number; without it the worker cannot tell how far off the line is.
// - "Pace" is the product's own word ("Above pace", the pace car) and the same word is used on the
//   band ("above pace"), on the ghost car ("Pace") and here: one word, one meaning on the whole slide.
// - Not "Target": the planned rate is also a target, and "target" means OEE % elsewhere in Redzone.
// - The planned rate in the Fact card (100) differs from pace (74). That gap confused people in the
//   product. The Fact card keeps "Planned rate" (it is the configured number people know) and the
//   gauge never shows the planned rate, so the two never sit side by side.
//
// ---------------------------------------------------------------------------------------------
// States
// Gauge (hero, Status band, FillStatus has no neutral):
// - at or above pace, or within 2% of the pace rate: positive. Band "Now: 23.5/min above pace", or
//   "Now: on pace". Arc green.
// - below pace beyond 2%: negative. Band "Now: 12.4/min below pace". Arc and pace mark red.
// Car (secondary, on the track):
// - ahead (beyond one minute of output at pace): positive. Pill "3,758 pouches ahead overall".
// - on pace (|unitsAhead| <= paceRate x 1 min, KB 74): neutral, car in color/data/neutral, pill
//   "On pace overall", dash icon.
// - behind: negative. Pill "1,120 pouches behind overall".
// - run complete: no pill, car at the finish line, neutral.
// Tolerances live in one constants block (SPEED_TOLERANCE, POSITION_TOLERANCE_MINUTES).
// Color is never the only signal: position against the ghost, the icon and the pill text carry it.
//
// ---------------------------------------------------------------------------------------------
// Layout (round 5)
// Two rows of EQUAL height (user point 3): top = hero tile + Fact card, bottom = race track card.
// One column grid, gaps from the spacing scale. The top cards match the chart's height.
// Consequence for the gauge (Builder measured about 448 px for a gauge with the number inside the
// arc): with equal rows each card is about 400 px tall, and minus the 76 px band and the padding the
// gauge gets about 260 to 280 px of height. That is enough because the number leaves the arc (user
// point 2): the arc only has to carry the mark and the color, not a 136 px value.
// Gauge shape (for the Builder): SEMICIRCLE. In a short, wide zone a semicircle of radius r needs r of
// height and 2r of width, so it gets about twice the radius a near-full (270 degree) dial would get in
// the same height. A near-full dial only wins in a square zone, which this layout does not have.
//
// Elements, top to bottom, with their data:
// 1. Hero tile (KPI tile, large frame), about 60% of the width:
//    - No visible title (user point 1): the gauge, the "/min" unit and the slide title "Run Speed"
//      make it evident. "Speed" stays as the accessible name of the tile.
//    - Left: the semicircle gauge (value speed, notch at paceRate WITHOUT text, ticks at 0 and max
//      only). Nothing else is written around the ring.
//    - Right: the value "97.5" with the unit "/min", KPI primary value role, left aligned next to the
//      gauge and centered vertically on it. It keeps the KPI tile's step-down sizes (136, 120, 104,
//      88) so large rates ("200,300/min") fit without moving the gauge.
//    - Pace line, directly under the value, left aligned with it (round 6):
//        [notch glyph] Pace 74/min
//      Glyph: the notch's own shape, a vertical bar 6 px wide (the notch width) and as tall as the
//      line's cap height (about 20 px), square ends like the notch. Color logic, the same as the
//      notch: below pace status/negative/content (red, exactly the notch's color); at or above pace
//      the notch is status/positive/on-fill because it sits on the green fill, and on the plain
//      surface the glyph takes text/primary, the same high-contrast neutral (an on-fill color on the
//      card surface would vanish in Light). Fixed geometry, documented in a comment.
//      Text: "Pace" in Inter body, text/secondary; "74/min" in Inter body-strong, text/primary.
//      Spacing: glyph to text spacing-xs; value baseline to pace line spacing-sm. The pace line is
//      never larger than body (28 px against the 136 px value, about 1:5), never colored except the
//      glyph, never wraps (nowrap): the value stays the hero.
//      Numbers: the same formatter as the hero value, full digits ("Pace 240,000/min" is 16
//      characters, about 250 px at body size, well inside the value column of about 500 px); compact
//      only from 100 million up, like the value ("Pace 240M/min"), so a 9 digit rate stays one short
//      line. The round 5 compact rule from 10,000 ("240K") is dropped: there is room now.
//      Accessible: the glyph is decorative (aria-hidden); the line reads "Pace 74 per minute".
//    - Status band across the bottom, as in States.
// 2. Fact card (existing), about 40% of the width, THREE facts (user point 3, recommendation: yes):
//    - "Run average": "96/min".
//    - "Planned rate": "100/min", detail "On schedule 66.1/min" (or "Schedule overrun").
//    - "Unplanned downtime": "1m"; row hidden when 0 (then two facts).
//    Neutral (status economy). "Started" moves to the track (time group, below).
// 3. Race track card (Chart card frame), full width:
//    - Header line 1: product (SKU and name, SKU not repeated) on ONE line, card title role,
//      text/primary.
//    - Header line 2: production "16,392 of 48,000 pouches": the produced count in Geist, chart
//      value role, text/primary; "of 48,000 pouches" in Inter body, text/secondary. It differs from
//      line 1 a little, as the user asked: other family, lighter color for the "of" part.
//    - Lane 1 (top): actual car at produced / plannedTotal, pill above its nose.
//    - Lane 2 (bottom): ghost car at (produced - unitsAhead) / plannedTotal, label "Pace".
//    - Finish line spanning both lanes.
//    - Time column to the right of the finish line (user decision, round 6). Three items in timeline
//      order, only one big number:
//        "Time to finish"          label, Inter body, text/secondary
//        "7h 7m"                   the product's duration (etaMinutes), KPI primary unit role
//                                  (Geist), text/primary. The only large value in the column.
//        "Started 2:25 PM"         Inter body: label text/secondary, time text/primary
//        "ETA Tomorrow 12:36 AM"   Inter body: label text/secondary, time text/primary
//      "Left at pace" is dropped.
//    - ETA here is DERIVED: the slide's clock time (now, the shell clock) plus etaMinutes, rounded
//      to the minute. It follows the user's mental model (ETA = expected finish time); the product's
//      own "ETA" is the duration, which the slide now calls "Time to finish".
//    - Clock format: the shell clock's time format (formatTime). Day part, for Started and ETA alike:
//      same day as now: time only ("2:25 PM"); the next day: "Tomorrow 12:36 AM"; the previous day:
//      "Yesterday 10:05 PM"; within the next or last 6 days: short weekday ("Fri 3:10 PM"); further:
//      short date ("Dec 12, 3:10 PM"). A run that crosses midnight therefore reads "Tomorrow".
//    - Run complete (etaMinutes absent): the whole column becomes "Run complete" (chart-value role,
//      text/primary), as now; no Started and no ETA lines.
//    - The column is as wide as its longest line (never wraps); the lanes take the rest of the width.
//      The round 4 fixed label column (120 px) must grow to fit "ETA Tomorrow 12:36 AM" (about
//      300 px at body size).
//    - Caveat: both "Time to finish" and the ETA assume the line runs AT PACE from now, not at the
//      current speed (a faster line finishes sooner). It lives in a title attribute on the column
//      ("Time to finish and ETA assume the line runs at pace, 74/min, from now"), in the column's
//      accessible label, and in the Docs entry of RaceTrack and the slide. No extra text on the slide:
//      the column would grow to four or five lines, which the user wants to avoid.
//    - Recommendation against (the user's decision stands): a TV has no hover, so on the plant floor
//      the caveat is invisible, and a clock time reads as a promise. When the line is far above pace,
//      the shown ETA is later than reality (conservative, never optimistic), which is the safer error.
//      Fine to ship; flagged so nobody claims the ETA is a forecast at current speed.
//
// Not shown (one line each):
// - Visible "Speed" title: evident (user point 1).
// - Started as a Fact: moved to the time group at the finish line.
// - Planned downtime (in the product when > 0): not a Must show; it does not move the cars.
// - Pace text on the ring: moved under the hero value (round 6).
// - "Left at pace" label: replaced by "Time to finish" (round 6).
// - Decimal counts: rounded to whole units.
//
// Open point for the user (not blocking): a one-line product name conflicts with INFO-23 (product
// names are never cut). Default for the Builder: one line; when the name does not fit, it wraps to a
// second line instead of being cut (the header grows, the lanes give up the height). Alternative:
// cut with an ellipsis and accept the INFO-23 exception. Recommendation: wrap.
//
// ---------------------------------------------------------------------------------------------
// Components (changes from round 4)
// - KPI tile (changed): the visible title becomes optional. Props: title: string (still required,
//   used as the accessible name), titleHidden?: boolean (visually hidden title). New named slot
//   "visual": a graphic placed to the LEFT of the value; the value and unit keep their step-down
//   sizes on the right. The round 4 default slot that replaced the value is no longer used by Run
//   speed (remove it if no other slide uses it). New named slot "detail" (round 6): one line under
//   the value, left aligned with it, for the pace line; the slide fills it (glyph and text).
// - SpeedGauge (changed): no longer draws the number or the unit. Props: value: number, max: number,
//   min = 0, marker: number, status: FillStatus, label: string (accessible name, includes the pace).
//   The unit prop is removed; markerLabel is removed (round 6: the notch has no text, so the
//   gauge also loses the room it reserved above the arc for that label). Semicircle, fits a zone about 2:1, scale 0 to
//   plannedRate x 1.25 up to a multiple of 10, fixed per run. Look, mark and arc colors as in round 4
//   (speedtest.net style, gradient and glow from the status tokens only, Light and Dark).
// - RaceTrack (changed): the time column replaces eta/etaLabel. Props: value, max, pace, status,
//   pillText?: string (absent when the run is complete), statusLabel, label, paceLabel = "Pace",
//   actualLabel = "Actual", timeLabel = "Time to finish", timeValue?: string ("7h 7m"; absent = run
//   complete, the whole column shows completeText), completeText = "Run complete",
//   startedTime: string ("2:25 PM", "Yesterday 10:05 PM"), etaTime?: string ("Tomorrow 12:36 AM"),
//   timeHint: string (title attribute and accessible note: "Time to finish and ETA assume the line
//   runs at pace, 74/min, from now"). startedText is replaced by startedTime (the labels "Started"
//   and "ETA" are fixed in the component). The day-part formatting (Tomorrow, Yesterday, weekday,
//   date) is a shared helper in utils/format, used for both times.
// - Chart card (changed): optional subtitle line under the title (prop subtitle?: string plus a
//   "subtitle" slot for the two-tone production line), and the title on one line by default (see
//   the open point).
// - Fact card, RaceCar, status tokens: unchanged. Car artwork stays in
//   src/assets/race/race-car-f1-top.svg, status color through currentColor (round 4).
//
// ---------------------------------------------------------------------------------------------
// Scenarios (Light and Dark)
// - Positive: speed above pace (97.5 vs 74), 3,758 ahead, 7h 7m left.
// - Negative: speed below pace, behind, long location and long product name (tests the one-line
//   header), 6 digit counts and a large rate ("200,300/min", pace "240,000/min": tests the value
//   and the pace line next to the gauge), and an ETA past midnight ("Tomorrow 12:36 AM").
// - Disagree: ahead overall, speed below pace now.
// Built after approval (stories): On pace (both tolerances), Run complete, No downtime, Schedule overrun,
// Over the gauge max, Stopped, Car at start, Car at finish, Very small numbers, Started yesterday.
// No empty state: the product skips the slide without a run. A clock or stop takeover covers the slide in the
// product and is not part of it. Deliberate difference: the product shows "0 Behind" in red exactly on
// schedule; here that is the neutral on pace state (dash icon).

// Tolerances (plan, States). Recommendations to confirm: change them here.
/** Speed counts as on pace within this share of the pace rate. */
const SPEED_TOLERANCE = 0.02
/** Position counts as on pace within this many minutes of output at the pace rate. */
const POSITION_TOLERANCE_MINUTES = 1

const props = defineProps<{ data: RunSpeedData }>()
const d = computed(() => props.data)

// One decimal only when there is one: "96", "66.1", "97.5", "200,300".
const rate = (n: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n)
// Pace label on the gauge: compact from 10,000 ("240K"), so it stays short next to the dial.
// Full digits ("240,000"); compact only from 100 million.
const paceText = computed(() => (d.value.paceRate >= 100_000_000 ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(d.value.paceRate) : rate(d.value.paceRate)))
const belowPace = computed(() => d.value.speed < d.value.paceRate)
const units = (n: number) => (Math.round(n) === 1 ? d.value.unit.singular : d.value.unit.plural)

// Gauge: the hero's single primary feedback.
const gap = computed(() => d.value.speed - d.value.paceRate)
const speedBand = computed<{ status: FillStatus; text: string }>(() => {
  if (Math.abs(gap.value) <= SPEED_TOLERANCE * d.value.paceRate) return { status: 'positive', text: 'Now: on pace' }
  return gap.value > 0
    ? { status: 'positive', text: `Now: ${rate(gap.value)}/min above pace` }
    : { status: 'negative', text: `Now: ${rate(-gap.value)}/min below pace` }
})
// Scale: plannedRate x 1.25 up to a multiple of 10, fixed for the run.
const gaugeMax = computed(() => Math.ceil((d.value.plannedRate * 1.25) / 10) * 10)

// Car: the track's one secondary status. Run complete: no chip, the car is at the finish.
const complete = computed(() => d.value.etaMinutes === undefined)
const car = computed<{ status: Status; pill?: string; label: string }>(() => {
  const n = d.value.unitsAhead
  if (complete.value) return { status: 'neutral', label: 'Run complete' }
  const tolerance = POSITION_TOLERANCE_MINUTES * d.value.paceRate
  if (Math.abs(n) <= tolerance) return { status: 'neutral', pill: 'On pace overall', label: 'On pace' }
  const count = formatCount(Math.abs(n))
  return n > 0
    ? { status: 'positive', pill: `${count} ${units(n)} ahead overall`, label: 'Ahead of pace' }
    : { status: 'negative', pill: `${count} ${units(-n)} behind overall`, label: 'Behind pace' }
})

const productLine = computed(() =>
  d.value.product.startsWith(d.value.sku) ? d.value.product : `${d.value.sku} · ${d.value.product}`,
)
const ghost = computed(() => d.value.produced - d.value.unitsAhead)
const timeLeft = computed(() => (d.value.etaMinutes === undefined ? undefined : formatDuration(d.value.etaMinutes)))
const producedText = computed(() => formatCount(d.value.produced))
const ofText = computed(() => `of ${formatCount(d.value.plannedTotal)} ${d.value.plannedTotal === 1 ? d.value.unit.singular : d.value.unit.plural}`)
const startedTime = computed(() => formatDayPart(d.value.startedAt, d.value.asOf))
// ETA = the data moment plus the minutes left, to the minute.
const etaTime = computed(() => {
  if (d.value.etaMinutes === undefined) return undefined
  const t = new Date(d.value.asOf.getTime() + Math.round(d.value.etaMinutes) * 60_000)
  return formatDayPart(t, d.value.asOf)
})
const timeHint = computed(() => `At the current pace of ${paceText.value}/min`)

// Detail under the planned rate: "On schedule 66.1/min", "Schedule overrun" once the scheduled end has passed, nothing without schedule data.
const scheduleDetail = computed(() => {
  const r = d.value.onScheduleRate
  if (r === undefined) return undefined
  return r > 0 ? `On schedule ${rate(r)}/min` : 'Schedule overrun'
})

const facts = computed<Fact[]>(() => {
  const list: Fact[] = [
    { label: 'Run average', value: `${rate(d.value.runAverage)}/min` },
    { label: 'Planned rate', value: `${rate(d.value.plannedRate)}/min`, detail: scheduleDetail.value },
  ]
  if (d.value.unplannedDowntimeMinutes) list.push({ label: 'Unplanned downtime', value: formatDuration(d.value.unplannedDowntimeMinutes) })
  return list
})
</script>

<template>
  <div class="rz-run-speed">
    <KpiTile
      class="hero"
      title="Speed"
      title-hidden
      value-role="secondary"
      :value="rate(d.speed)"
      unit="/min"
      :band-status="speedBand.status"
      :band-text="speedBand.text"
    >
      <template #visual>
        <SpeedGauge
          :value="d.speed"
          :max="gaugeMax"
          :marker="d.paceRate"
          :status="speedBand.status"
          :label="`Speed ${rate(d.speed)} per minute, pace ${rate(d.paceRate)}`"
        />
      </template>
      <template #detail>
        <span class="pace" role="text" :aria-label="`Pace ${paceText} per minute`">
          <svg class="pace-glyph" :class="{ below: belowPace }" width="6" height="20" viewBox="0 0 6 20" aria-hidden="true"><rect width="6" height="20" /></svg>
          <span class="pace-label">Pace</span>
          <span class="pace-value">{{ paceText }}/min</span>
        </span>
      </template>
    </KpiTile>
    <FactCard :facts="facts" layout="list" />
    <!-- One line, cut with an ellipsis: accepted exception to INFO-23 for this header (user decision); the full name is the title attribute. -->
    <ChartCard class="track-card" :title="productLine" one-line>
      <template #subtitle>
        <span class="produced">{{ producedText }}</span> <span>{{ ofText }}</span>
      </template>
      <RaceTrack
        :value="d.produced"
        :max="d.plannedTotal"
        :pace="ghost"
        :status="car.status"
        :pill-text="car.pill"
        :status-label="car.label"
        :time-value="timeLeft"
        :started-time="startedTime"
        :eta-time="etaTime"
        :time-hint="timeHint"
        :label="`${producedText} ${ofText}. ${car.pill ?? car.label}. ${timeLeft ? `${timeLeft} to finish, ETA ${etaTime}.` : 'Run complete.'}`"
      />
    </ChartCard>
  </div>
</template>

<style scoped>
/* Two rows of equal height on the sheet padding; hero about 60% of the width, facts about 40%. */
.rz-run-speed {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-xl);
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--rz-spacing-md);
}
/* The hero tile fills its row instead of the fixed 380 px. Its value uses the KPI secondary role (104 px), fixed in every state. The gauge column is a fixed 460 px (fixed geometry), so the dial and the value never move between states. */
.rz-run-speed .hero {
  --kpi-visual-width: 460px;
  height: 100%;
}
.track-card {
  grid-column: 1 / -1;
}
/* Production line: the produced count in Geist (chart value), the rest in Inter body, text/secondary. */
.produced {
  font: var(--rz-tv-type-chart-value);
  color: var(--rz-color-text-primary);
}
/* Pace line under the hero value: the glyph repeats the dial's notch (6 x 20 px, fixed geometry). */
.pace {
  display: inline-flex;
  align-items: center;
  gap: var(--rz-spacing-xs);
  font: var(--rz-tv-type-body);
}
.pace-glyph rect {
  fill: var(--rz-color-text-primary);
}
.pace-glyph.below rect {
  fill: var(--rz-color-status-negative-content);
}
.pace-label {
  color: var(--rz-color-text-secondary);
}
.pace-value {
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
}
</style>
