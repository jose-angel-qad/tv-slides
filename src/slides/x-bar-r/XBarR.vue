<script setup lang="ts">

// =============================================================================================
// DESIGN PLAN, ROUND 4 (2026-12-16, Planner). Replaces the round 3 plan. The Builder rewrites this
// file, types.ts, mock.ts and the stories from it; the round 3 build (git history) is only a starting
// point. Sources: docs/agent/source-notes/x-bar-r.md (X below, item numbers), x-bar-r-how-it-works.md,
// guide section "X-Bar R", KB capture x-bar-r-1.png, sibling plan src/slides/spc-dashboard/SpcDashboard.vue
// (SPC below). Logged in docs/agent/questions.md, "X-Bar R (round 4 plan)".
//
// Question (final): "Is this characteristic in control right now, and if not, what happened?"
// Guide's version: "Is this characteristic in control?" Researcher proposed "stable and capable right
// now". Why the change: the product judges control on the LATEST sample only ("right now", X 9-10); the
// out of control answer is useless without the failed rule and where it shows on the chart ("what
// happened"). Capability (Cpk) stays as support, not as half of the question: the product has no
// capability target or pass mark (X Configuration), so the slide cannot answer "capable" with a verdict
// without inventing one. Same wording family as the SPC dashboard ("in control right now").
//
// ---------------------------------------------------------------------------------------------
// How these charts read (plain language, for the product designer)
// - Characteristic: one thing Quality measures, for example "Case weight". Every so often an operator
//   weighs a few cases: that group is one sample.
// - X-bar ("x with a bar") = the average of one sample. One dot per sample on the top chart. It shows
//   where the process sits and whether it moves.
// - Range = highest minus lowest value inside one sample. One dot per sample on the bottom chart. It
//   shows how consistent the cases are with each other (small = consistent). When a sample is a single
//   reading, the range is the difference with the previous reading (moving range), so the first sample
//   has no range at all.
// - USL and LSL (upper and lower spec limit): the customer's tolerance, typed by Quality. Outside them =
//   product that does not meet the requirement.
// - UCL and LCL (upper and lower control limit): the process's normal range, calculated from past
//   samples (center plus or minus 3 sigma). On a healthy line they sit inside the spec. A dot outside them
//   = "something changed on the line", usually before bad product. That early warning is why SPC exists.
// - Target: the aim, typed by Quality. Center: the average of past sample averages, the middle of UCL and
//   LCL. Mean (x double bar): the average of every reading in this run. Center and mean are both "where
//   the process sits", calculated two slightly different ways.
// - Sigma: the typical variation. Shown as "sigma of x-bar", the variation of the averages.
// - Cp: how many times the process spread fits inside the spec width, ignoring where it sits. Cpk: the
//   same, but measured to the NEAREST spec limit, so it drops when the process drifts off center. Rule of
//   thumb in plants: above 1.33 comfortable, below 1 the process will make bad product. The product does
//   not use any of these thresholds.
// - In control: no rule failed on the latest sample. Rules: a dot outside UCL or LCL, or a pattern unlikely
//   by chance (9 in a row on one side, 6 in a row rising, and similar).
// - What a person on the floor should read, in order: is it in control; if not, which rule and which
//   dots; then, walking closer, how near the dots are to the spec limits and whether the spread grows.
//
// ---------------------------------------------------------------------------------------------
// Understanding
// Data (field: source):
// - location (shell), product name (X title, may be missing), characteristic name with tag ("Case
//   Weight [QA]"): X Data fields, capture.
// - Status of the latest stored sample for this product: in control, failed rules (10 fixed rules, product
//   priority order), or no status (non threshold characteristic): X 10. Filtered by the company or
//   characteristic rule list. Can come from an earlier run (X Inconsistencies).
// - X-bar points for the current run: mean, time, stored failed rules, edited, deleted: X Data fields 11.
// - Range points: range, time. No limits, no R-bar, no range rules anywhere in the product: X 2, 11.
//   With single readings the first range is a padding 0, not a measurement: X 2.
// - Stored UCL, Center, LCL of the latest non deleted sample (may be missing early in a run, X 8). USL,
//   LSL, Target, Spec standard: typed per product, any may be missing (X 6). Mean, sigma of x-bar, Cp,
//   Cpk: recomputed over the run, null when not computable (X 3-7). Decimal precision per
//   characteristic. No unit field.
// - Window: current run start to now, every sample (no cap). No current run: slideshow skips the slide.
// Intent: the operator or quality tech sees whether the process changed, before defects. The status gives
// yes or no and the rule; the X-bar chart shows the dots that broke the rule against control and spec
// limits; the range chart shows whether consistency inside samples is getting worse; Cpk tells how much
// margin the process has to the spec.
// Required elements: characteristic name (guide); in or out of control with the rule in plain words
// (guide, X proposal); X-bar chart with its limits (guide); range chart (guide; "with its limits" cannot be
// met, see below); Cp and Cpk (guide); product name (X proposal, SPC alignment).
// Gaps (not blocking, logged): no range limits in the data; status may come from an earlier run.
//
// ---------------------------------------------------------------------------------------------
// Answer (hero): KPI tile at the top left (reused). Value "In control" / "Out of control" (KPI secondary
// role, as round 3). Status band (the slide's only primary feedback) says what happened, never repeats
// the value:
// - In control: positive, check icon, "No rule failed on the latest sample".
// - Out of control, a limit rule failed: negative, octagon icon (`dangerous`). Only pattern rules failed:
//   warning, triangle icon. Same severity as the product and the SPC dashboard.
// - Band text: one rule in plain words, SPC wording, limit rules first, then product priority, then "and 1
//   more rule": "1 point above UCL", "1 point below LCL", "9 in a row on the high side / low side", "6 in a
//   row rising / falling", "2 of 3 close to UCL / LCL", "4 of 5 drifting high / low".
// Tile title: characteristic name (wraps, never cut). Subtitle: product name (wraps, INFO-23); spec
// limits and Cpk belong to the product, so the viewer must know which one. No product: no subtitle.
//
// Numbers: which of the 11 are worth showing (user delegated the choice)
//   USL, LSL     ON THE CHART as spec lines with labels. They are the hard wall; seeing dots near them is
//                the reason to look. Not repeated in a column.
//   UCL, LCL     ON THE CHART as control lines with labels. The rules are read against them.
//   Target       ON THE CHART as the target line (aim). Aligns with the SPC dashboard.
//   Center       DROPPED. It is the middle of UCL and LCL by construction (or equals Target with fixed
//                limits); in the KB it is 0.27 from Target, so two labels would collide and two near lines
//                confuse. "High side / low side" in the rule text reads without it. SPC does the same.
//   Mean         SHOWN, third neutral fact (user decision, Gemini input gemini-answers-xbar-r.md item 7).
//                Plain language: the average of every reading in this run. Operators compare it with
//                Target to see if the run is centered or drifting toward one spec limit ("running heavy").
//                Label "Run average", detail "Target 58.20" (or "No target set"). Characteristic decimals.
//                Neutral: no tolerance for centering exists in the product.
//   Sigma of x-bar DROPPED. Meaningless at distance and disagrees with the stored limits (X Inconsistencies).
//   Spec         DROPPED. Meaning unclear to the floor, often "-" (capture). SPC does the same.
//   Cpk          SHOWN, first fact, 2 decimals: the one capability number that includes drift. Neutral (no
//                product target). Label "Cpk", detail "Margin to the nearest spec limit" (INFO-24).
//   Cp           SECOND LEVEL: second fact, same card, detail "Margin if centered". Kept because the guide
//                asks for it and the gap between Cp and Cpk tells "fix the centering, not the spread".
// Fact order: Cpk, Cp, Run average (three facts, list layout).
// Missing Cp/Cpk: value "Not available" with the reason as detail: "Needs both spec limits", "Needs more
// samples", "No spread in samples yet" (sigma 0, X Not confirmed). Never a bare dash.
//
// Must show, mapped:
// - Characteristic and product: hero title and subtitle.
// - In or out of control and the rule: hero value, Status band.
// - X-bar chart: Chart card "Average per sample" (chart-title role, 36 px container title). LineChart, not
//   zero based, dots shown. Lines, right end labels "UCL 62.59" (name body text/secondary, value
//   chart-target-value): UCL and LCL dashed text/secondary; Target dashed strong (system target line);
//   USL and LSL solid 2 px text/secondary. Y scale covers UCL, LCL, Target and every dot, padded; a spec
//   line outside it is not drawn and its label pins to the top or bottom edge with an arrow (SPC rule;
//   in the KB, spec 46.56 to 69.84 around control 53.28 to 62.59 would squash the control band). Labels at
//   least 34 px apart; a colliding spec label pins like an off scale one. Missing lines are not drawn.
// - Flags (SPC language): only the latest sample's failed rules are marked. Limit rule: octagon flag on the
//   latest dot. Pattern rule: PeriodBand (warning, negative if a limit rule also failed) over the dots the
//   rule reads (last 9, 6, 3 or 5) with a short label ("9 high"), soft tint for long bands. Older stored
//   failures are not flagged (an in control chart never shows red; the product draws them unfiltered,
//   X 11). A dot outside UCL is still visibly outside the dashed line.
// - Latest dot emphasized (24 px, value label with surface halo): it is the sample the status judges.
// - Range chart: Chart card "Range per sample". Zero based (a spread; zero is meaningful), dots shown, no
//   lines, no flags, no status, same plot width and x positions as the X-bar chart (shared labelWidth) so
//   each range sits under its average. Honest about limits: none are drawn and none are computed on the TV
//   (an R-bar or UCL(R) the product does not have, and that the status ignores, would invent a verdict).
//   No "no limits" caption either: an absent line says nothing false. Open request to engineering
//   (questions.md): the server could send R-bar and UCL(R); the design must not depend on it. If they
//   arrive later they are drawn like the X-bar control lines (dashed, labeled), with no range rules.
// - Padding zero: when readings are single (moving range), the first range is left out: no dot and no
//   segment under the first average. It is never drawn as 0 (INFO-20: zero is data, this is not).
// - Cp, Cpk and run average: Fact card (list) under the hero.
// - Legend row under the Range card, right column (ChartLegendItem, body text/secondary), SPC wording:
//   [dashed] "UCL, LCL: control limits, the normal range" [solid] "USL, LSL: spec limits, the product
//   tolerance" [dashed strong] "Target". INFO-24.
// X axis: time labels every n samples (at most 5, the latest labeled), same on both charts. Y ticks: few
// plain numbers at the characteristic's decimals on the Range chart; none on the X-bar chart (labeled
// lines are its scale, as SPC).
//
// Status from points outside the window (user decision to design it): the server checks rules over the
// product's last samples, which can include the end of an earlier run. When a failed pattern rule reads
// more points than the chart holds (for example "9 in a row on the high side" with 4 samples in this
// run), the band covers every visible dot and the Status band adds a second short line in body role:
// "Includes samples from before this run". The rule words stay; the note only says the cause can be
// outside the visible window. A limit rule always sits on the latest dot, so it never needs the note.
// Data: the Builder derives it (rule points > visible points); no new field.
// Not shown: Center, sigma of x-bar, spec standard (above); the number column itself (values move to
// lines and facts); edited and deleted samples are not marked (user decision): only valid active points
// are drawn, deleted ones are left out (they do not count in the statistics), edited ones look like any
// point (orange or red would read as process alerts; audit trail lives in Quality reports); stepped limit lines
// (current limits drawn flat; steps only in the first 25 samples and every 25th); Pp, Ppk (not shown in
// the product either); axis titles "X-Bar" and "Range" rotated (card titles replace them). Gamification:
// none in the product (X Game-like elements), nothing to carry.
//
// ---------------------------------------------------------------------------------------------
// Layout (kept from round 3, which the user saw; the question and data shape did not change)
// a) Left column 760 px: hero tile on the X-bar row, Fact card on the Range row; right: X-bar card (11) over
//    Range card (9), legend row under. CHOSEN: the answer is read first, the charts get the width for a
//    full run, and both charts share one time axis column so points line up vertically.
// b) Status as a full width band on top, charts below, Cp/Cpk as a strip: the answer becomes thin text.
// c) X-bar full width with the status in its title, Range and capability side by side below: the range
//    loses the shared axis.
// Graphic references: Run Throughput and Discrete location (KPI tile with Status band), Run Speed (Fact
// card), Counts (LineChart finish, bands, flags), Pareto and Fast Cycles (legend row slot), Hourly slides
// (target line style, 36 px container titles). SPC dashboard: same line styles, flags, bands, rule words.
// SPC alignment summary: rule words, severity icons, latest dot emphasis, latest-only flags, line styles,
// Target line and no Center, spec edge pinning, legend text, filtered status (product filters here; SPC
// assumes the same). Difference kept: X-Bar R shows the whole run, Y ticks on Range, Cp/Cpk.
//
// Components: reused TvShell, KpiTile (valueRole secondary, Status band), FactCard (list), ChartCard,
// LineChart, ChartLegendItem. LineChart extensions shared with the SPC dashboard plan (one build serves
// both): RefLine variant `spec` and target emphasis, pinned off scale labels, `markLatest`, `flagIndexes`.
// New for this slide: LineChart accepts a null value (no dot, no segment, x position kept) for the padding
// range. No new component.
// Data model (types.ts): productName?, decimals, xbar: { t, mean, failedRules: SpcRule[] }[],
// range: { t, value: number | null }[] (same length and times as xbar), status 'in-control' |
// 'out-of-control' | 'none', failedRules (latest sample, filtered), limits { ucl?, lcl?, target?, usl?,
// lsl? }, cp, cpk (number | null), cpReason?, runAverage (number | null). SpcRule ids identical to the SPC dashboard.
//
// ---------------------------------------------------------------------------------------------
// Scenarios. First pass (Light and Dark):
// - Base "In control": Case weight [QA], Blueberry Shortcake 12 ct, 18 samples, control 53.28 to 62.59,
//   Target 58.20, spec 46.56 to 69.84 (spec labels pinned), Cpk 1.47, Cp 1.54.
// - Negative "Out of control, limit rule": long characteristic and product names (wrap), latest dot above
//   UCL (octagon), the last 9 on the high side (band), "1 point above UCL and 1 more rule", Cpk 0.84.
// Then: status from earlier-run samples (6 samples in a new run, "9 in a row on the high side", band over
// all 6 dots, note "Includes samples from before this run"); out by a pattern rule only (warning triangle, "6 in a row rising" band); no samples in this run
// (hero neutral "No samples yet", band "Waiting for the first sample of this run", charts replaced by one
// sentence; an earlier run's status is not shown, it would contradict the empty chart); single readings
// with moving range (first range left out, sigma uses the moving group); one spec limit only (one spec
// line, Cp and Cpk "Not available, Needs both spec limits"); early run with no control limits yet; long
// run with many dots; no status (neutral "No status for this characteristic"); loading.
// Cannot happen, not designed: no current run (slide skipped); live update during the stay (loads once).
// =============================================================================================
import { computed, ref } from 'vue'
import ChartCard from '../../components/card/ChartCard.vue'
import FactCard, { type Fact } from '../../components/card/FactCard.vue'
import KpiTile from '../../components/card/KpiTile.vue'
import ChartLegendItem from '../../components/data-viz/ChartLegendItem.vue'
import LineChart, { type PeriodBand, type RefLine } from '../../components/data-viz/LineChart.vue'
import { useElementSize } from '../../utils/useElementSize'
import { formatTime } from '../../utils/format'
import type { FailedRule, XBarRData, XBarRule } from './types'

const props = defineProps<{ data: XBarRData }>()
const d = computed(() => props.data)
const fmt = (n: number) => n.toFixed(d.value.decimals)

// Rule words (SPC dashboard wording) and how many dots each rule reads.
const WORDS: Record<XBarRule, (dir: 'up' | 'down') => string> = {
  'above-ucl': () => '1 point above UCL',
  'below-lcl': () => '1 point below LCL',
  'nine-one-side': (dir) => `9 in a row on the ${dir === 'up' ? 'high' : 'low'} side`,
  'six-trend': (dir) => `6 in a row ${dir === 'up' ? 'rising' : 'falling'}`,
  'two-of-three': (dir) => `2 of 3 close to ${dir === 'up' ? 'UCL' : 'LCL'}`,
  'four-of-five': (dir) => `4 of 5 drifting ${dir === 'up' ? 'high' : 'low'}`,
}
const SHORT: Record<XBarRule, (dir: 'up' | 'down') => string> = {
  'above-ucl': () => '',
  'below-lcl': () => '',
  'nine-one-side': (dir) => `9 ${dir === 'up' ? 'high' : 'low'}`,
  'six-trend': (dir) => `6 ${dir === 'up' ? 'rising' : 'falling'}`,
  'two-of-three': (dir) => `2 of 3 ${dir === 'up' ? 'high' : 'low'}`,
  'four-of-five': (dir) => `4 of 5 ${dir === 'up' ? 'high' : 'low'}`,
}
const POINTS: Record<XBarRule, number> = { 'above-ucl': 1, 'below-lcl': 1, 'nine-one-side': 9, 'six-trend': 6, 'two-of-three': 3, 'four-of-five': 5 }
const isLimit = (r: FailedRule) => r.rule === 'above-ucl' || r.rule === 'below-lcl'

// Limit rules first, then the product's priority order.
const rules = computed(() => [...d.value.failedRules].sort((a, b) => Number(isLimit(b)) - Number(isLimit(a))))
const limitFailed = computed(() => rules.value.some(isLimit))

const hero = computed(() => {
  if (d.value.status === 'in-control') return { value: 'In control', band: 'positive' as const, text: 'No rule failed on the latest sample' }
  const [first, ...rest] = rules.value
  const text = first ? WORDS[first.rule](first.direction) + (rest.length ? ` and ${rest.length} more rule${rest.length > 1 ? 's' : ''}` : '') : 'A rule failed on the latest sample'
  return { value: 'Out of control', band: limitFailed.value ? ('negative' as const) : ('warning' as const), text }
})

// X-bar chart: limits as lines, the latest sample's flags only.
const lines = computed<RefLine[]>(() => {
  const l = d.value.limits
  const out: RefLine[] = []
  if (l.ucl != null) out.push({ value: l.ucl, label: 'UCL' })
  if (l.lcl != null) out.push({ value: l.lcl, label: 'LCL' })
  if (l.target != null) out.push({ value: l.target, label: 'Target', emphasis: true })
  if (l.usl != null) out.push({ value: l.usl, label: 'USL', variant: 'spec' })
  if (l.lsl != null) out.push({ value: l.lsl, label: 'LSL', variant: 'spec' })
  return out
})
const n = computed(() => d.value.xbar.length)
const flagIndexes = computed(() => (limitFailed.value && n.value ? [n.value - 1] : []))
const bands = computed<PeriodBand[]>(() => {
  const out: PeriodBand[] = []
  const pattern = rules.value.find((r) => !isLimit(r))
  if (pattern && n.value) {
    const k = Math.min(POINTS[pattern.rule], n.value)
    out.push({ from: n.value - k, to: n.value - 1, status: limitFailed.value ? 'negative' : 'warning', label: SHORT[pattern.rule](pattern.direction) })
  }
  return out
})

// Time labels: at most 5, the latest always labeled, the same on both charts.
const labelAt = computed(() => {
  const step = Math.max(1, Math.ceil(n.value / 5))
  const set = new Set<number>()
  for (let i = n.value - 1; i >= 0 && set.size < 5; i -= step) set.add(i)
  return set
})
const xLabel = (p: { t: Date }, i: number) => (labelAt.value.has(i) ? formatTime(p.t) : '')

// Both charts reserve the same right margin so each range sits under its average.
const LABEL_W = 240 // rz-raw: fixed geometry, room for the inline labels ("Target 355.00") on both charts

const facts = computed<Fact[]>(() => {
  const x = d.value
  const na = x.cpReason ?? 'Not available'
  return [
    { label: 'Cpk', value: x.cpk != null ? x.cpk.toFixed(2) : 'Not available', detail: x.cpk != null ? 'Margin to the nearest spec limit' : na },
    { label: 'Cp', value: x.cp != null ? x.cp.toFixed(2) : 'Not available', detail: x.cp != null ? 'Margin if centered' : na },
    { label: 'Run average', value: x.runAverage != null ? fmt(x.runAverage) : '–', detail: x.limits.target != null ? `Target ${fmt(x.limits.target)}` : 'No target set' },
  ]
})

const xbarEl = ref<HTMLElement | null>(null)
const rangeEl = ref<HTMLElement | null>(null)
const xbarSize = useElementSize(xbarEl)
const rangeSize = useElementSize(rangeEl)
</script>

<template>
  <div class="rz-xbar-r">
    <KpiTile
      class="hero"
      :title="d.characteristic"
      :subtitle="d.productName"
      title-wrap
      :value="hero.value"
      value-role="secondary"
      :band-status="hero.band"
      :band-text="hero.text"
    />
    <ChartCard class="xbar" title="Average per sample">
      <div ref="xbarEl" class="chart-area">
        <LineChart
          v-if="xbarSize.width.value && xbarSize.height.value"
          :points="d.xbar"
          :lines="lines"
          :bands="bands"
          :zero-based="false"
          show-points
          mark-latest
          inline-labels
          soft-bands
          :y-ticks="false"
          :flag-indexes="flagIndexes"
          :format="fmt"
          :x-label="xLabel"
          :label-width="LABEL_W"
          :label-gap="40"
          :width="xbarSize.width.value"
          :height="xbarSize.height.value"
        />
      </div>
    </ChartCard>
    <FactCard class="facts" :facts="facts" layout="list" />
    <ChartCard class="range" title="Range per sample">
      <div ref="rangeEl" class="chart-area">
        <LineChart
          v-if="rangeSize.width.value && rangeSize.height.value"
          :points="d.range"
          show-points
          mark-latest
          :format="fmt"
          :x-label="xLabel"
          :label-width="LABEL_W"
          :label-gap="40"
          :width="rangeSize.width.value"
          :height="rangeSize.height.value"
        />
      </div>
    </ChartCard>
    <ul class="legend" aria-label="Legend">
      <ChartLegendItem type="target" label="UCL, LCL: control limits, the normal range" />
      <ChartLegendItem type="spec" label="USL, LSL: spec limits, the product tolerance" />
      <ChartLegendItem type="target-strong" label="Target" />
    </ul>
  </div>
</template>

<style scoped>
.rz-xbar-r {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-lg);
  display: grid;
  /* rz-raw: fixed left column (760 px) for the hero and the facts, the charts take the rest */
  grid-template-columns: 760px minmax(0, 1fr);
  grid-template-rows: minmax(0, 11fr) minmax(0, 9fr) auto;
  gap: var(--rz-spacing-md);
}
.rz-xbar-r .hero {
  grid-column: 1;
  grid-row: 1;
  height: auto;
  min-height: 0;
}
.xbar {
  grid-column: 2;
  grid-row: 1;
}
.facts {
  grid-column: 1;
  grid-row: 2;
  min-height: 0;
}
.range {
  grid-column: 2;
  grid-row: 2;
}
.chart-area {
  flex: 1;
  min-height: 0;
}
.legend {
  grid-column: 1 / -1;
  grid-row: 3;
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-xl);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
