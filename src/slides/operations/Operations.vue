<script setup lang="ts">
// Design plan, round 4 (2026-12-16). Replaces round 3. Built from docs/agent/source-notes/operations.md (code facts)
// and the user's final decisions of 2026-12-16: (1) the per minute count chart is removed (the Counts slide shows it)
// and its space goes to what needs action; (2) the shift OEE keeps the product's four target levels (star, green,
// amber, red), each with its own icon and word; (3) Data sheets and Maintenance are hidden when the customer does not
// have Compliance or Reliability (PROVISIONAL: the server gating is not confirmed, the design decides).
//
// ---------------------------------------------------------------------------------------------
// Question (refined; replaces the guide's "What needs attention on this line right now?")
// "What is waiting for someone to act on at this line, and is the run on schedule?"
// Why: the guide's question was written before the code facts. "Attention" was read as breakdowns, but the slide
// has no breakdown count (breakdowns only exist as a full screen takeover, out of scope here). What the slide really
// holds is two things: work waiting for a person (problems without a reason, data sheets, maintenance checks) and
// the run's standing (units ahead or behind, shift OEE level, progress and time left). With the chart removed the
// waiting work is the only part a person can act on from the floor, so it leads; the run standing is the context.
// Researcher's proposal ("Is this line on plan, and what is waiting...") is kept in substance with the order flipped.
//
// ---------------------------------------------------------------------------------------------
// Understanding
// Data (field: meaning; source = source note calc N unless stated):
// - problemsWaiting: problems of the current shift with no reason (problem type) yet. Non-cycle lines: only problems
//   with no asset; cycle lines: all. 0 with no shift. NOT breakdowns. (calc 4)
// - dataSheetsOpen: open data sheets at this line whose template is flagged "include in operations page", plus open
//   sheets assigned to the line's companion user. Maintenance checks excluded. Does not depend on the shift. (calc 5)
// - maintenanceOpen: open maintenance check data sheets at this line with the same flag. (calc 6)
// - compliance, reliability (new booleans): module flags. Not sent by the TV API today (configuration, Not confirmed).
// - unitsVsSchedule: run output minus min(planned quantity, standard rate x run target % x run time without planned
//   downtime). Signed, whole number, run unit of measure (for example "EA", "POUCH"). Product hides it when the run
//   reached its planned quantity and shows exactly 0 as a red "-0". (calc 1)
// - shiftOee (percent, one decimal in the capture) and oeeLevel (victory status: star, green, amber, red; only green
//   or red when the enterprise has no target offsets). The level may be judged on OAE when the target is OAE while
//   the number is OEE (inconsistency, open). Target values themselves are not part of the slide data. (calc 2)
// - run: product name (run name, or run id, SKU and product name), completed (output) and planned quantity, progress
//   = completed / planned clamped 0..1, timeLeft = (planned - completed) / target rate (hours and minutes), hidden
//   when complete, 0 when the target rate is 0. (calc 3)
// - shift start time (the time next to the sunrise icon), product image, page background by line status. (calc 2, 11)
// - Breakdown call and countdown clock: full screen takeovers. (calc 9, 10) Out of scope (see Not shown).
//
// Intent: the slide is the line's to-do board for the crew and the lead. The counts say what is waiting for a person
// (reasons to pick, sheets to fill, checks to do). The run facts say whether the run keeps its schedule and how the
// shift is doing against its targets, so the crew knows how urgent the waiting work is.
//
// Required elements (final must show, refined from the guide and the Researcher's list):
// 1. Problems waiting for a reason (count).  2. Open data sheets (count, Compliance only).
// 3. Open maintenance checks (count, Reliability only).  4. Units ahead or behind schedule for the current run.
// 5. Shift OEE with its target level (star, green, amber, red).  6. Current product, progress to planned quantity and
// time left. Removed from the guide's list: count trend (user decision 1), breakdowns (no such data on the slide).
//
// ---------------------------------------------------------------------------------------------
// Answer (hero): the "Waiting for action" card, left and largest. One row per counter, count first in the KPI
// primary value role (Geist Bold), then the label in the card title role. A Status band at the top of the card is
// the slide's one primary feedback (INFO-05) and says it in words:
// - any count above 0: warning, "{n} items waiting" (sum of the rows shown; "1 item waiting");
// - all counts 0: positive, "Nothing waiting".
// Why: the question asks first what is waiting; the counts are the only data that say it and the band turns them into
// one verdict readable in under 5 seconds.
// Severity: a count above 0 is warning (work waiting for a person), not negative. The product turns it solid red and
// pulsing; red stays for being behind schedule and for the red OEE level. No pulsing (no attention motion on TV).
//
// Must show, mapped:
// 1. Problems: hero row "Problems waiting for a reason" (the full words, so it is not read as breakdowns). Row icon
//    `flag` (identity, outlined, text/secondary). Count above 0: warning triangle + count in warning content color.
//    Count 0: "None" in text/secondary, neutral, no icon (no green, no check).
// 2. Data sheets: hero row "Data sheets open", icon `assignment`, same rules. Hidden when compliance is false.
// 3. Maintenance: hero row "Maintenance checks open", icon `build`, same rules. Hidden when reliability is false.
//    Rows have a fixed height (one third of the card body); with fewer rows the card keeps its size and the empty
//    space stays at the bottom (no stretching, no filler). With only Problems, the band reads "{n} problems waiting".
// 4. Units vs schedule: Stat tile, title "Run schedule", value "390 EA" + word "behind" or "ahead". Behind: negative
//    status line "Behind schedule" with the octagon. Ahead: neutral, no status (status economy). Exactly 0: "On
//    schedule", neutral (fixes the product's red "-0"). Run complete: "Run complete", neutral. Target rate 0 or
//    missing: "No target rate", neutral (the product would show every unit as ahead, a false green).
// 5. Shift OEE: Stat tile, title "Shift OEE", value "96.0%", status line always shown with the level's icon and word:
//      star  -> icon `star` (filled), positive content color, word "Above stretch target"
//      green -> `check_circle`, positive content, "On target"
//      amber -> `warning`, warning content, "Below target"
//      red   -> `dangerous`, negative content, "Below minimum"
//    Offsets disabled (two levels): green "On target", red "Below target" (there is no minimum then).
//    Exception, stated on purpose: Run (Fast Cycles) uses two states per asset (no amber, no star) because the four
//    level rule does not reach the TV per asset. Here the shift's victory status does reach the TV, so the four levels
//    are the product's own verdict (user decision 2). It also breaks status economy (a secondary tile shows a positive
//    status): accepted because the star is the slide's only sense of play and green tells it apart from the star.
//    Tokens: no new color. Star uses status/positive/content: it is a stronger "met"; the filled star shape and the
//    word carry the difference, so it is never color alone. A yellow star token would add a third layer outside the
//    semantic status set and fail contrast on the light surface.
// 6. Product, progress and time left: shared run card on top, full width. Product name in the card title role, wraps
//    to two lines, never truncated; run id and SKU as the code. Progress bar (ProgressBar sm) with "4,210 of 12,000
//    EA". Right group: clock icon, "Time left", "7h 5m". Complete: "Run complete" replaces time left, bar full.
//
// Not shown:
// - Per minute count chart and its standard rate line: user decision 1, the Counts slide already shows them.
// - Shift start time and sunrise icon: answers no must show item; "Shift OEE" already names the window.
// - Product image: decoration, the name says it (and long names need the width).
// - Red pulsing tiles: replaced by warning icon and color, no motion.
// - Page background by line status (stopped red, slow orange): a frame effect, mostly hidden; line state belongs to
//   the run state slides. Out of scope.
// - Breakdown call and countdown clock takeovers: not asked; assumed out of scope (open question in questions.md).
// - Victory points (4, 2, 1, 0): the product does not show them on this slide.
// - Left slide carousel: optional TV setting, not part of the slide.
//
// Layout options:
// a) Three count tiles in a row on top, run facts below: three equal tiles read as three heroes; the band has no home.
// b) Product layout: counters in a narrow left column, tiles on top: the counters are the answer and get the least room.
// c) Chosen: run card across the top (short strip, the long product name needs the width); below it, left about 60%
//    the "Waiting for action" card (Status band on top, rows below); right about 40% two stacked Stat tiles, "Run
//    schedule" over "Shift OEE". The answer is the largest block and reads first; the band says it in words; the run
//    context sits on top and right without competing (secondary type roles).
// Container titles in the card title role (36 px, md-plus) as in the approved slides; tiles use the Stat tile frame.
// Graphic references: Run (Fast Cycles) for the shared run card on top; Shift Throughput and Discrete location for
// Stat tiles with a status line footer; Run Throughput for the Status band finish; Pareto for the empty state.
// Layout reuse: only the run card strip (same data shape: product, progress, one timing fact). No other layout reused:
// no approved slide answers a "what is waiting" question with counts.
//
// Components:
// - Reused: TvShell and SlideHeader (story frame), StatusBand, StatusIcon, MaterialIcon, StatTile (with its
//   StatusLine footer), ProgressBar, EmptyState.
// - Reused with a small extension: CycleRunCard. Its right group is cycle specific ("Avg. cycle"); add a generic right
//   fact (icon, label, value) so Operations shows "Time left 7h 5m". Not a new component: same frame, same data shape.
// - Reused with a small extension: AttentionCountCard (made for this slide in round 3, has a story): add the band on
//   top, a row identity icon, "None" for 0, fixed row height. StatusLine: optional icon override, used only for the
//   star level.
// - New: none. Removed from the slide: ChartCard, LineChart, FactCard.
// - types.ts and mock.ts rewritten by the Builder: drop trend, plannedRate, breakdown, oeeTarget; add run (product,
//   code, completed, planned, unit), timeLeftMinutes, oeeLevel, hasTargetOffsets, shift state (active, scheduled
//   start, none).
//
// Scenarios. First pass (build these two first):
// 1. Base "Work waiting, behind schedule": Line 22; 7 problems waiting, 2 data sheets, 0 maintenance (band warning
//    "9 items waiting"); 390 POUCH behind; shift OEE 84.2% amber "Below target"; run "76797 RZ Apple Sauce Pouch
//    3.2 oz Cinnamon Variety 12 Pack", 4,210 of 12,000 POUCH, 7h 5m left.
// 2. Positive extreme "Nothing waiting, star": all counts 0 (band positive "Nothing waiting", rows "None"); 3,778
//    POUCH ahead (neutral); shift OEE 96.0% star "Above stretch target".
// Later (after the user approves the first two): Reliability off (no Maintenance row); Compliance off (no Data sheets
// row); both off (Problems row only, band "{n} problems waiting"); no open problems with sheets open; green and red
// OEE levels; offsets disabled (green or red only); no shift with a scheduled start ("Shift starts at 6:00 AM",
// OEE "–", problems 0, data sheets and maintenance still counted); no run ("No run", schedule tile "–"); run complete;
// target rate 0 ("No target rate", time left "–"); exactly on schedule; long product name (two lines); large counts
// (3 digits) and large units (5 digits); summary request failed (EmptyState); Light and Dark for all.
import { computed } from 'vue'
import AttentionCountCard, { type AttentionRow } from '../../components/card/AttentionCountCard.vue'
import CycleRunCard from '../../components/card/CycleRunCard.vue'
import StatTile from '../../components/card/StatTile.vue'
import type { MaterialIconName } from '../../components/icon/MaterialIcon.vue'
import type { Status } from '../../components/status/status'
import { formatCount, formatDuration } from '../../utils/format'
import type { OeeLevel, OperationsData } from './types'

const props = defineProps<{ data: OperationsData }>()
const d = computed(() => props.data)

// Waiting for action: the rows shown follow the module flags, the band sums the rows shown.
const rows = computed<AttentionRow[]>(() => {
  const r: AttentionRow[] = [{ label: 'Problems waiting for a reason', count: d.value.problemsWaiting, icon: 'flag' }]
  if (d.value.compliance) r.push({ label: 'Data sheets open', count: d.value.dataSheetsOpen, icon: 'assignment' })
  if (d.value.reliability) r.push({ label: 'Maintenance checks open', count: d.value.maintenanceOpen, icon: 'build' })
  return r
})
const band = computed(() => {
  const total = rows.value.reduce((sum, r) => sum + r.count, 0)
  if (total === 0) return { status: 'positive' as const, text: 'Nothing waiting' }
  const onlyProblems = rows.value.length === 1
  const noun = onlyProblems ? (total === 1 ? 'problem' : 'problems') : total === 1 ? 'item' : 'items'
  return { status: 'warning' as const, text: `${formatCount(total)} ${noun} waiting` }
})

// Run card: product, progress and time left. Complete: "Run complete" replaces the time left.
const run = computed(() => d.value.run)
const complete = computed(() => !!run.value && run.value.completed >= run.value.planned)
const runFact = computed(() => {
  if (!run.value) return undefined
  if (complete.value) return { label: 'Run complete' }
  return { label: 'Time left', value: run.value.timeLeftMinutes != null ? formatDuration(run.value.timeLeftMinutes) : '–', icon: 'schedule' as MaterialIconName }
})

// Run schedule tile.
const schedule = computed(() => {
  const r = run.value
  if (!r) return { value: '–', unit: undefined, text: 'No run', status: undefined as Status | undefined }
  if (complete.value) return { value: '–', unit: undefined, text: 'Run complete', status: undefined }
  if (!d.value.hasTargetRate) return { value: '–', unit: undefined, text: 'No target rate', status: undefined }
  const n = d.value.unitsVsSchedule ?? 0
  if (n === 0) return { value: '0', unit: r.unit, text: 'On schedule', status: undefined }
  if (n < 0) return { value: formatCount(-n), unit: `${r.unit} behind`, text: 'Behind schedule', status: 'negative' as Status }
  return { value: formatCount(n), unit: `${r.unit} ahead`, text: 'Ahead of schedule', status: undefined }
})

// Shift OEE tile: four levels (two without target offsets), each with its icon and word.
const LEVEL: Record<OeeLevel, { status: Status; text: string; icon?: MaterialIconName }> = {
  star: { status: 'positive', text: 'Above stretch target', icon: 'star_fill' },
  green: { status: 'positive', text: 'On target' },
  amber: { status: 'warning', text: 'Below target' },
  red: { status: 'negative', text: 'Below minimum' },
}
const oee = computed(() => {
  const dd = d.value
  if (dd.shift.state !== 'active' || dd.shiftOee == null || !dd.oeeLevel) {
    const text = dd.shift.state === 'scheduled' ? `Shift starts at ${dd.shift.startsAt}` : 'No shift'
    return { value: '–', ...{ status: undefined as Status | undefined, text, icon: undefined as MaterialIconName | undefined } }
  }
  const level = !dd.hasTargetOffsets && dd.oeeLevel === 'red' ? { ...LEVEL.red, text: 'Below target' } : LEVEL[dd.oeeLevel]
  return { value: `${dd.shiftOee.toFixed(1)}%`, ...level }
})
</script>

<template>
  <div class="rz-operations">
    <CycleRunCard
      v-if="run"
      class="run"
      :product="run.product"
      :code="run.code"
      :completed="run.completed"
      :planned="run.planned"
      :unit="{ singular: run.unit, plural: run.unit }"
      :fact="runFact"
    />
    <section v-else class="run no-run">No run</section>
    <AttentionCountCard class="waiting" title="Waiting for action" :rows="rows" :band="band" />
    <div class="tiles">
      <StatTile
        class="tile"
        title="Run schedule"
        :value="schedule.value"
        :unit="schedule.unit"
        :status="schedule.status"
        :status-text="schedule.text"
        fit
      />
      <StatTile
        class="tile"
        title="Shift OEE"
        :value="oee.value"
        :status="oee.status"
        :status-text="oee.text"
        :status-icon="oee.icon"
        fit
      />
    </div>
  </div>
</template>

<style scoped>
.rz-operations {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-lg);
  display: grid;
  /* About 60 / 40: the answer is the largest block, the run context sits right. */
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  grid-template-rows: auto minmax(0, 1fr);
  gap: var(--rz-spacing-md);
}
.run {
  grid-column: 1 / -1;
}
.waiting {
  min-height: 0;
}
.tiles {
  min-height: 0;
  display: grid;
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: var(--rz-spacing-md);
}
/* The tile frame is 380 px tall for the tile row of other slides; here two tiles share the column. */
.rz-operations .tile {
  height: auto;
  min-height: 0;
}
.no-run {
  display: flex;
  align-items: center;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl);
  border: 1px solid var(--rz-color-border-subtle); /* rz-raw: 1 px card border, the card style */
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
  font: var(--rz-tv-type-card-title);
  color: var(--rz-color-text-secondary);
}
</style>
