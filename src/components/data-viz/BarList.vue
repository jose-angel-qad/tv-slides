<script setup lang="ts">
import { computed } from 'vue'
import StatusIcon from '../status/StatusIcon.vue'
import ProblemMarker from './ProblemMarker.vue'
import type { Status } from '../status/status'
import { HATCH_CSS, HBAR_GAP, HBAR_THICKNESS, barRadius } from './chartGeometry'

// Inventory: "Pareto row" / "Current Leader bar" (Data viz). One shared component for ranked or
// ordered horizontal bars: Pareto problems, Leaderboard points, top problems, cycles per asset.
// Each row: label (wraps to two lines, never cut, INFO-23) with an optional detail line, a bar on
// one shared scale that starts at zero, and the value at the end, outside the bar (design guide).
// Bars use data/neutral. A row with warning or negative status colors its bar and value with
// status/{status}/content and shows the status icon (secondary feedback, A11Y-10).
// In-progress rows are hatched, like the current hour. An optional target draws one dashed
// text/secondary line across every row (label it in the card legend, INFO-16).
// Geometry from chartGeometry: bar 32 px thick and 24 px between rows in every list (never from the
// number of rows), end corners rounded min(10, thickness x 0.15), shared hatching.
// Label column width from the `labelWidth` prop (default 520).
// variant="behind" (compact list, Top problems): the bar is the label's own box, so the text always sits on the fill.
// The box starts at the left edge of the row, is as tall as the label (it wraps, never cut), is a soft negative tint
// (surface/raised, a neutral pill like the platform's Problems list) and ends in a 4 px solid text/secondary edge
// (rounded) that carries the length. An optional `marker` (circle or asterisk, see Problem marker) opens the row. Length = the value's share of the row, but never
// shorter than the text (width fit-content, min-width the share), so a short bar never lets the edge cut through the words.
// Over the label an optional `prefix` (the count, "9 ×" with a non-breaking space, text/secondary). The value sits outside
// at the right (chart-value). Value 0 draws no box fill. This is the one exception to "same bar thickness in every list".
// The default variant is unchanged.
export interface BarListRow {
  id: string
  label: string
  /** Second line under the label: problem type, product, state. */
  detail?: string
  value: number
  valueText: string
  status?: Status
  inProgress?: boolean
  /** `behind` variant only: the symbol before the count (circle = unplanned, asterisk = planned), colored by problem type. */
  marker?: { shape: 'circle' | 'asterisk'; color?: string }
  /** `behind` variant only: the count before the label ("9 ×"). */
  prefix?: string
  /** Accessible name of the row when the visible text is split ("Waiting for materials, 9 times, 4 minutes lost"). */
  ariaLabel?: string
  /** The answer row (first of a ranking): label in card-title weight and the bar in text/primary. One per list. */
  lead?: boolean
  /** No value to draw (an asset that is not reporting): no bar, the value text in text/secondary. */
  noData?: boolean
}

const props = withDefaults(
  defineProps<{ rows: BarListRow[]; max?: number; target?: number; labelWidth?: number; variant?: 'default' | 'behind' }>(),
  { labelWidth: 520, variant: 'default' },
)
const max = computed(() => props.max ?? Math.max(...props.rows.map((r) => r.value), props.target ?? 0, 1))
const pct = (n: number) => `${Math.max(0, Math.min(100, (n / max.value) * 100))}%`
const attention = (s?: Status) => s === 'warning' || s === 'negative'
const geometry = {
  '--bar-h': `${HBAR_THICKNESS}px`,
  '--bar-gap': `${HBAR_GAP}px`,
  '--bar-r': `${barRadius(HBAR_THICKNESS)}px`,
  '--bar-hatch': HATCH_CSS,
}
</script>

<template>
  <ul v-if="props.variant === 'behind'" class="rz-bar-list behind" :style="geometry">
    <li v-for="r in props.rows" :key="r.id" class="brow" :aria-label="r.ariaLabel">
      <div class="btext">
        <span class="bbar" :class="{ none: r.value <= 0 }" :style="{ minWidth: r.value > 0 ? pct(r.value) : undefined }"><ProblemMarker v-if="r.marker" class="marker" :shape="r.marker.shape" :color="r.marker.color" /><span class="btxt"><span class="prefix" v-if="r.prefix">{{ r.prefix }}&nbsp;</span>{{ r.label }}</span></span>
      </div>
      <span class="bvalue" aria-hidden="true">{{ r.valueText }}</span>
    </li>
  </ul>
  <ul v-else class="rz-bar-list" :style="{ '--label-w': `${props.labelWidth}px`, ...geometry }">
    <li v-for="r in props.rows" :key="r.id" class="row">
      <div class="labels">
        <span class="label" :class="{ lead: r.lead }">{{ r.label }}</span>
        <span v-if="r.detail" class="detail">{{ r.detail }}</span>
      </div>
      <div class="track">
        <div
          v-if="!r.noData"
          class="bar"
          :class="[{ hatched: r.inProgress, lead: r.lead }, attention(r.status) ? r.status : '']"
          :style="{ width: pct(r.value) }"
        />
        <div v-if="props.target != null" class="target" :style="{ left: pct(props.target) }" />
      </div>
      <div class="value" :class="[attention(r.status) ? r.status : '', { 'no-data': r.noData }]">
        <StatusIcon v-if="attention(r.status)" :status="r.status!" :size="36" />
        <span>{{ r.valueText }}</span>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.rz-bar-list {
  display: flex;
  flex-direction: column;
  gap: var(--bar-gap);
  margin: 0;
  padding: 0;
  list-style: none;
}
.row {
  display: grid;
  grid-template-columns: var(--label-w) minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--rz-spacing-lg);
}
.labels {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.label {
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
}
.label.lead {
  font: var(--rz-tv-type-card-title);
}
.detail {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.track {
  position: relative;
  height: var(--bar-h);
}
.bar {
  height: 100%;
  min-width: 4px;
  border-radius: 0 var(--bar-r) var(--bar-r) 0;
  background: var(--rz-color-data-neutral);
}
.bar.lead {
  background: var(--rz-color-text-primary);
}
.bar.warning {
  background: var(--rz-color-status-warning-content);
}
.bar.negative {
  background: var(--rz-color-status-negative-content);
}
.bar.hatched {
  background: var(--bar-hatch);
}
.target {
  position: absolute;
  top: calc(-1 * var(--rz-spacing-xs));
  bottom: calc(-1 * var(--rz-spacing-xs));
  width: 0;
  border-left: 3px dashed var(--rz-color-text-secondary);
}
.value {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--rz-spacing-3xs);
  min-width: 120px;
  font: var(--rz-tv-type-chart-value);
  color: var(--rz-color-text-primary);
  white-space: nowrap;
}
.value.no-data {
  color: var(--rz-color-text-secondary);
}
.value.warning {
  color: var(--rz-color-status-warning-content);
}
.value.negative {
  color: var(--rz-color-status-negative-content);
}

/* variant behind. The label sits on its bar: the bar is the label's own box, so it is never shorter than the text
   (width fit-content, min-width = the value's share of the row), and a long label wraps inside the row. Fixed geometry:
   value column min 96 px (a "1h 5m" at chart-value), rows gap xs, text padding xs / md, 4 px end edge. */
/* Fixed geometry note: the Top problems card is 424 px tall, so rows are tight (padding 3xs, gap 2xs). */
.behind {
  gap: var(--rz-spacing-2xs);
}
.brow {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--rz-spacing-md);
}
.btext {
  min-width: 0;
}
.bbar {
  display: flex;
  align-items: flex-start;
  gap: var(--rz-spacing-xs);
  box-sizing: border-box;
  width: fit-content;
  max-width: 100%;
  padding: var(--rz-spacing-3xs) var(--rz-spacing-md);
  border-right: 4px solid var(--rz-color-text-secondary);
  border-radius: 0 var(--bar-r) var(--bar-r) 0;
  background: var(--rz-color-surface-raised);
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
  overflow-wrap: anywhere;
}
.marker {
  /* 24 px marker centered on the first text line (line height 34 px). */
  margin-top: 5px; /* fixed: centers the 24 px marker on the 34 px first line (5 + 24 + 5) */
}
.btxt {
  min-width: 0;
}
.bbar.none {
  border-right: 0;
  background: none;
}
.prefix {
  color: var(--rz-color-text-secondary);
}
.bvalue {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 96px;
  font: var(--rz-tv-type-chart-value);
  color: var(--rz-color-text-primary);
  white-space: nowrap;
}
</style>
