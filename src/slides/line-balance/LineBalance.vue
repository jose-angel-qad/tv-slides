<script setup lang="ts">
import { computed } from 'vue'
import ChartCard from '../../components/card/ChartCard.vue'
import StepFlowChart from '../../components/data-viz/StepFlowChart.vue'
import { wipAlertSummary } from '../../components/data-viz/stepFlow'
import type { LineBalanceData } from './types'

// ROUND 3 (user corrections, 2026-12-11; they supersede ROUND 2 items 2, 3, 4, 5 and 6 where they differ):
// 1. Bars are tall again: the tallest reaches the top gridline, which sits 48 px (value 34 + 8, rounded) below the
//    chart top. 2. Bars are data/neutral (the regular chart blue). 3. No "Bottleneck" badge: the bar of the station
//    receiving the largest WIP, only when that WIP is High, is status/negative/content (ties each; none without an
//    upper threshold or with max 0). No starved bar; the Low card stays. 4. Two gridlines (1 px, data/axis at 50%),
//    each with its number on the left (body, text/secondary), in a 64 px gutter clear of the first bar; baseline
//    stays. 5. Header right block: line 1 "Work in progress (WIP) alerts" in chart-value (text/primary), line 2
//    "Low ≤ 2 · High ≥ 5 units" in body (text/secondary). 6. Connectors and arrowheads keep a 16 px gap from every
//    bar edge at both ends (cards stay on the continuous connector, same y); card minimum width 176 so the line
//    stays visible on both sides.
//
// ROUND 2 (Reviewer round 1 and user decisions, 2026-12-11). Fixed by the user; they supersede the round 4 text
// below wherever they differ:
// 1. Key question: "Where is work piling up between stations?" (the guide's question, extended). "Running short"
//    and "starved" are not Redzone vocabulary (the code only has the lower and upper WIP warning), so there is
//    no station-level starved or low-WIP marker; the Low card and its arrow already say it. Supersedes the
//    key question below and every "which station is running short" mention.
// 2. Marker: "Most WIP" is dropped (not in the brief). The marker says "Bottleneck" only above the station whose
//    incoming WIP is the largest AND in High alert; ties get one each; none when thresholds are unset or nothing
//    is High. A bottleneck is negative: pill on status/negative/subtle with subtle-border, negative octagon and
//    the word in status/negative/content. Supersedes Q3 (neutral pill, "Most WIP").
// 3. Hierarchy: the WIP cards are the hero, the bars are context. Bars are shorter (the top gridline is 400 px
//    above the baseline, the tallest bar about 380; before 504) and quieter (a 55% tint of data/neutral over the
//    surface, existing token via color-mix).
// 4. Gridlines (data/axis, 2 px, ~5 nice steps from evenGrid) run behind the bars and the opaque cards; the
//    baseline stays. No Y axis labels: bars carry direct values (INFO-18) and the label gutter would take width
//    the cards use. Hourly charts keep labels because their bars have no stable scale cue; here the gridlines
//    are only a quiet scale reference. Supersedes Q7 (no gridlines).
// 5. Cards: the KPI surface gradient (--rz-gradient-surface-default) with a 2 px border.subtle border and
//    elevation/card; High and Low lay the status subtle tint (to 55% at the bottom) over the gradient with a
//    border of the status content color at 55%, and the octagon / triangle icon. All cards one size (192 x 148,
//    grow together). Content: "WIP" small label (body, secondary), the number in the slide-title role (44 px
//    bold), and for alerts a status line (icon + High/Low). CONTENT CHANGE from the brief: "WIP: n" becomes
//    label "WIP" over the number n, to make the number large; the High/Low second line is kept. Cards and
//    connector are centered vertically in the plot (baseline to top, lane y = baseline / 2), one shared y;
//    bars and values are in the station columns, cards in the gaps. The Bottleneck marker sits above its value,
//    or above the card tops when that spot would touch the cards or the connector. Arrowheads land on a bar edge only for bars taller than the lane; shorter bars leave the line ending
//    in the air at the bar's x (known, accepted).
// 6. Header: ChartCard `large` (slide-title role, 44 px bold). Right block follows Counts (a column, right
//    aligned, no icon): line 1 label "Work in progress (WIP) alerts" (body, text/secondary), line 2 the value
//    "Low ≤ 2 · High ≥ 5 units" (chart-value, text/primary). Single bound: "alert" and one part; none: hidden.
// 7. Cheap Reviewer items: card contrast raised (status border at 55% content, gradient tint, elevation).
//    Not applied: unit or "this shift" in the title (the user keeps the title).
//
// Design plan (round 4: redesign from the user's brief and wireframe, 2026-12-11)
// Sources: docs/agent/wireframes/line-balance-brief.md (functional rules fixed), line-balance-wireframe.webp
// (structure and sample numbers only; our tokens, type roles, status economy and A11Y win over its look),
// docs/agent/source-notes/line-balance.md, guide and KB "Line Balance". Replaces the round 3 plan (queue
// bars, "Most waiting" title, safeRange). Open user questions are logged in docs/agent/questions.md
// ("Line Balance round 4"); each has a first-pass default below, so the Builder is not blocked.
//
// QUESTION
// Guide: "Where is work piling up?" Round 2 (user): "Where is work piling up between stations?" (the guide's
// question, extended; no starvation wording, see ROUND 2 item 1).
//
// UNDERSTANDING
// Data (field: source):
// - steps[]: id, name, sequenceOrder (process order; averageStepOrderIndex today, can be fractional).
//   Brief section 4, source note calc 1, 3.
// - stepsCompleted per step: good units completed at that step in the current shift (shift start to now,
//   voided excluded). Brief, source note calc 2.
// - incomingWip per step (undefined for the first): units that finished the previous step and wait to enter
//   this one, plus paused units when pauseSteps is on. Today's data is keyed "after step X"; incomingWip of
//   step i+1 = waiting after step i. Source note calc 4-5, brief section 2.B.2.
// - lowerWipWarning, upperWipWarning: location level, both optional. Inclusive alerts (High: >= upper,
//   Low: <= lower, High evaluated first). Same result as today's exclusive safe range. Brief section 3,
//   source note calc 8.
// - location: shell header only (slideshow title "<location> Line Balance"). Not in the brief interface.
// - Not in the data: step targets, WIP age, unit name, per-buffer limits.
// Intent: let a line leader see from across the floor where units are stacking up between stations (send help
// to the station after the pile) and which station is starved. Completed counts are context: they show the
// drop in output across the line that explains the pile.
// Required elements (brief + guide must show): steps in process order; steps completed per step (bars, value
// above, name below); WIP between each pair of adjacent steps with its alert state; the station with the
// highest incoming WIP (guide "the step with the most WIP", brief "Bottleneck"); the threshold rule in the
// container header when configured.
//
// ANSWER (hero)
// The WIP lane: one fixed-size node between every pair of stations on one shared horizontal connector. It is
// the answer to "where", so it gets the container (node box) and the primary text color; bars are context and
// stay quieter (narrow, value labels secondary). An alert node is the first thing seen: status subtle tint,
// status border, its own icon and word. The station marker ("Bottleneck") names the station that receives the
// largest pile. No Status band: there is no single main KPI (INFO-05), all statuses are secondary feedback.
//
// MUST SHOW, mapped
// - Steps in process order: stations sorted by sequenceOrder (component sorts, never trusts input order),
//   left to right. Names below the baseline, body-strong, text/primary, centered, wrap to 2 lines, never
//   rotated or cut (INFO-23).
// - Steps completed per step: vertical bar per station in data/neutral from zero (INFO-18), value above it
//   (chart-target-value role, 28 px Geist semibold, text/secondary). No status on bars ever (brief, no targets).
// - WIP between steps: node "WIP: {n}" (chart-value role, 32 px Geist semibold, text/primary, centered).
//   Neutral: one line. Alert: line 2 is icon + word (status-line role, 28 px Inter medium, status content
//   color). States from stepFlow.ts wipState(n, lower, upper) -> 'high' | 'low' | 'neutral', High first.
// - Station with the highest incoming WIP: marker above that station's completed value (see rule below).
// - Threshold rule: ChartCard actions slot, same baseline as the title (ChartCard `baseline`).
//
// DECISIONS (first-pass defaults; user questions in docs/agent/questions.md)
// Q2 Title: keep the brief's "Steps completed per station" (ChartCard regular chart-title role, 32 px, NOT
//   `large`). Why: every node labels itself ("WIP: n"), the bars have no other label, so the title's job is to
//   name the bars; visual weight, not the title, favors WIP. Not `large`, so the title does not outrank the
//   nodes. Alternative for the user: "Work in progress between stations" with bars labeled "38 done".
// Q3 Bottleneck rule: the marker keeps the brief's presence rule (station(s) with max incomingWip, only when
//   max > 0; ties mark every tied station), but its word and weight follow the evidence:
//   - that station's incoming node is High -> "Bottleneck": pill, status/neutral/subtle fill, 1 px
//     status/neutral/subtle-border, body-strong text/primary, radius full, padding 4 x 16. No status color: the
//     High node right next to it already carries the negative status (status economy, no double red).
//   - otherwise (in range, Low, or upperWipWarning unset) -> "Most WIP": plain body text, text/secondary, no
//     pill. Satisfies the guide's "step with the most WIP" without calling 3 units a bottleneck.
//   Why not the brief as is: with WIP 4 / 3 / 3 / 3 all inside the limits, "Bottleneck" would point at a
//   healthy station every time the line is balanced (crying wolf), and the word would mean nothing by week two.
// Q4 Icons (A11Y-10, A11Y-11, existing status shapes): High = negative, dangerous_fill (octagon), word "High",
//   status/negative/subtle fill + subtle-border. Low = warning, warning_fill (triangle), word "Low",
//   status/warning/subtle fill + subtle-border. Why: a pile-up is the slide's question and the stronger signal;
//   a starved station is the downstream symptom and is common at shift start (WIP 0), so it should not shout
//   as loud. Both stay "Alert" as the brief says; only severity differs. Icon via StatusIcon, 28 px. Line 1
//   stays text/primary (key value keeps 7:1 contrast); only line 2 takes the status content color.
// Q5 Hierarchy and legibility: node value 32 px (md, chart-value) on a container; bar values 28 px secondary;
//   names 28 px body-strong; marker 28 px. A11Y-01 check on a 55 in 1080p TV (0.63 mm/px, Geist cap height
//   ~0.71 em): 32 px = 0.57 in caps, readable as text to ~14 ft, as a key value to ~6 ft; 44 px (lg) = 0.78 in,
//   ~19 ft / ~8 ft. md is chosen because the node width it allows fits up to 6 stations; lg would cap the line
//   at 5. Same limit as the approved hourly charts' 32 px values. User may ask for lg.
// Q6 Header summary: body role (28 px Inter regular), text/secondary, right side of the header:
//   "Work in progress (WIP) alerts: Low ≤ 2 · High ≥ 5 units". Explains "WIP" once (INFO-24), real ≤ ≥
//   glyphs, middle dot separator, "alerts" because the nodes say High/Low (not "thresholds"). Single bound:
//   "Work in progress (WIP) alert: High ≥ 5 units" / "...: Low ≤ 2 units". None: hidden (brief). Order Low then
//   High as the brief. Fits one line next to the title (~770 px + ~430 px title in 1760 px).
// Q7 Geometry: see LAYOUT. Y axis and gridlines dropped (brief asks for them; user question): bars carry direct
//   value labels (INFO-18), bars are context, and horizontal gridlines look like the horizontal connectors at
//   distance (in the wireframe the 20 gridline runs just above the connector lane). The axis gutter would also
//   take ~64 px the nodes need. Kept: the baseline (data/axis, AXIS_STROKE 2 px).
// Q8 Data gaps (tell the user, not solved on the slide): WIP has no age (12 units for 5 min or 2 h look the
//   same); the queue after the last listed step (finished there, product still in progress) exists in today's
//   data but has no slot in the brief model, so it is dropped; thresholds are per location, not per buffer;
//   bars are shift totals while WIP is a live snapshot, so at shift start bars are near 0 and WIP 0 everywhere
//   trips Low on every node (handoff "start of shift"); no unit name in the data ("units" is generic); where
//   admins set the thresholds and their usual values are not confirmed.
// A11Y-17 vs "fixed-size node": nodes get one shared min size (176 x 100) and keep it in all states (an
//   alert never resizes a node); if a language or a 4-digit value needs more, every node grows together
//   (size = max of measured nodes), so they stay equal and nothing is cut.
//
// NOT SHOWN
// - Y axis and gridlines (Q7). Legend: nodes and marker are labeled directly.
// - Red bars or bar status: brief rule, no step targets.
// - Red "Bottleneck" chip of the wireframe: neutral pill (Q3). Same red warning icon for High and Low: split (Q4).
// - Triangles and the "100 or more is bigger" rule of today: fixed-size nodes.
// - Queue after the last step (Q8). Paused units shown apart: they are inside incomingWip.
// - Round 3 elements: queue bars, "Most waiting" title, safeRange dashed lines, "done" labels.
//
// LAYOUT (1920 x 1080; slide padding 24 / 40 / 40 as Hourly counts; ChartCard 1840 x 828, padding 40,
// inner 1760 x 748; header 40 + gap 24; body 1760 x 684)
// Options:
// a) Ranked list of buffers by WIP: fastest "where", but loses process order and the flow (must show).
// b) Brief's flow, bars dominant (wireframe): process order and flow are clear, but wide blue bars are the
//    loudest mark and the answer (nodes) is small.
// c) Brief's flow, WIP-first weighting. CHOSEN: same structure and rules as the brief; the answer is a place
//    in a sequence, so the flow is the right form; weight moves to the node lane.
// Body, top to bottom (fixed geometry, 4 px scale):
// - Marker reserve 96: pill 44 (34 line + 2 x 4 padding + border) + 8 + bar value 34 + 8, rounded up.
// - Bar zone 504: tallest bar = max(stepsCompleted) reaches the top of the zone; no rounded ceiling (no axis).
//   Value label 8 px above each bar top. Bars from zero; a 0 bar draws nothing but keeps its value "0".
// - Baseline at 600 (data/axis, 2 px, full plot width).
// - Gap 12, names zone 70 (2 lines x 34 + 2). Total 96 + 504 + 2 + 12 + 70 = 684. Short names leave the
//   zone partly empty; the baseline stays at the same height in every scenario.
// Horizontal: station column C = 240 (label width C - 16 = 224, names wrap inside it). Station centers
//   x_i = C/2 + i x (1760 - C) / (n - 1). n = 5 -> pitch 380.
// Bars: 64 px wide, radius min(10, 64 x 0.15) = 9.6 (vBarPath), top corners. Stated exception to the 62% slot
//   rule (chartGeometry comment): the gap between bars holds the WIP node, it is not empty space, and narrow
//   bars keep the context quiet. Width 64 is fixed for every station count up to 6.
// WIP lane: one shared center height for every connector and node: node bottom 32 above the baseline, so the
//   lane center = baseline - 82 (node 100 / 2 + 32). Low lane on purpose: every bar taller than ~16% of the
//   max reaches it, so the arrow lands on a bar edge in normal shifts, and nodes never cover value labels.
//   Connector: from the right edge of bar i to the left edge of bar i+1, 3 px (TARGET_STROKE), text/secondary
//   (3:1 for lines, A11Y-07), passes behind the node. Arrowhead: filled triangle 16 x 16, text/secondary, tip on
//   the left edge of bar i+1. n = 5: gap between bars 380 - 64 = 316, node 176, visible segments 70 each side.
// Node: min 176 x 100, padding 12 x 16, radius md (16), 2 px border, lines 36 + 4 + 36. Neutral:
//   surface/raised fill, border/subtle border, one centered line. High / Low: status subtle fill + subtle-border,
//   two lines. "WIP: 999" at 32 px is ~136 px, inside 176 - 32.
// Capacity: pitch must be >= 64 + 176 + 2 x 32 = 304 -> up to 6 stations at this size. 7+ stations (handoff)
//   need a compact node (number only, "WIP" named once in the header), which changes the brief's node text;
//   that is a later user question, not built now.
// Graphic references: Hourly counts / Hourly OEE (ChartCard header with a quiet right line on the same
//   baseline, bar language: data/neutral, rounded tops, direct labels, data/axis baseline), Run status badge
//   (pill finish for the marker), Cycles (status icon next to a value). No layout reuse: no approved slide shows
//   a flow between stations.
//
// COMPONENTS
// - Reused: TvShell/SlideHeader (shell), ChartCard (title, actions slot, `baseline`), StatusIcon (negative,
//   warning), chartGeometry (vBarPath, barRadius, AXIS_STROKE, TARGET_STROKE), formatCount.
// - Rewritten, not new: data-viz/StepFlowChart.vue keeps its inventory name ("Step flow chart", Line balance's
//   chart) and is rebuilt to this plan. Props: steps (LineBalanceStep[]), lowerWipWarning?, upperWipWarning?
//   (number | null). Only Line Balance and the DataViz story use it. The round 3 queue-bar form is removed.
// - stepFlow.ts rewritten: types LineBalanceStep and the WIP part of LineBalanceData (brief section 4), plus
//   wipState(n, lower, upper), stationMarker(steps, upper) -> { ids, kind: 'bottleneck' | 'most' } | null,
//   wipAlertSummary(lower, upper) -> string | null. FlowStep, SafeRange, mostWaiting, outsideSafeRange go.
// - New: none. The node and the marker stay inside StepFlowChart (one use; no other slide needs them yet).
// - Builder writes: DataViz.stories (Step flow chart: neutral and alert stories), DataViz.mdx "Step flow chart"
//   entry rewritten, one Changelog line.
//
// DATA MAPPING (types.ts)
// LineBalanceData = { location: string (shell only) } + brief LineBalanceData { steps: LineBalanceStep[];
// lowerWipWarning?: number | null; upperWipWarning?: number | null }. LineBalanceStep = { id, name,
// sequenceOrder, stepsCompleted, incomingWip? } exactly as the brief. First step: incomingWip undefined, no node
// before it. Ready for the handoff scenarios: nulls, single bound, ties, zeros, large WIP, many steps.
//
// SCENARIOS (first pass). Location "Enclosure Assembly 2", thresholds Low <= 2, High >= 5 in both.
// - Base "Balanced line": Framing 42, Welding 39, Wiring 35, Testing 32, Packaging 29; incomingWip 3 (Welding),
//   4 (Wiring), 3 (Testing), 3 (Packaging). All nodes neutral; "Most WIP" above Wiring (35).
// - Negative "Pile-up before Wiring" (wireframe): Framing 38, Welding 35, Wiring 23, Testing 23, Packaging 19;
//   incomingWip 3 (Welding, neutral), 12 (Wiring, High), 0 (Testing, Low), 4 (Packaging, neutral).
//   "Bottleneck" above Wiring (23). Numbers are consistent: each WIP = previous completed - next completed.
// Both in Light and Dark. Later (after approval): brief section 6 handoff list.
const props = defineProps<{ data: LineBalanceData }>()

// Header summary of the location's alert rule. Hidden when no threshold is configured.
const summary = computed(() => wipAlertSummary(props.data.lowerWipWarning, props.data.upperWipWarning))
</script>

<template>
  <div class="rz-line-balance">
    <ChartCard class="card" title="Steps completed per station" large>
      <template v-if="summary" #actions>
        <div class="summary">
          <span class="summary-label">{{ summary.label }}</span>
          <span class="summary-value">{{ summary.value }}</span>
        </div>
      </template>
      <StepFlowChart
        :steps="props.data.steps"
        :lower-wip-warning="props.data.lowerWipWarning"
        :upper-wip-warning="props.data.upperWipWarning"
      />
    </ChartCard>
  </div>
</template>

<style scoped>
/* Same sheet padding as Hourly counts; the chart card takes the whole body. */
.rz-line-balance {
  position: absolute;
  inset: 0;
  display: flex;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-xl);
}
.card {
  flex: 1;
  min-width: 0;
}
.summary {
  /* Counts pattern: a label line and its value below, right aligned. */
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--rz-spacing-3xs);
  white-space: nowrap;
}
.summary-label {
  font: var(--rz-tv-type-chart-value);
  color: var(--rz-color-text-primary);
}
.summary-value {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
</style>
