<script setup lang="ts">
import { computed } from 'vue'
import { HBAR_THICKNESS, barRadius } from './chartGeometry'

// Inventory: "Bar cell" (Data viz). One horizontal bar with its figures, built to sit inside a table cell (Pareto's Output
// lost column). It owns no list layout (Bar list does) and has no goal or remainder (Progress bar does): the bar is a plain
// quantity on a scale shared by every row of the table.
// Geometry from chartGeometry: 32 px thick, end corners min(10, thickness x 0.15), neutral gray (text/secondary, the gray of target lines and
// legend marks; the blue data/neutral would read as a category). The bar keeps the left area
// of the cell and its length is the true share of `max`, from zero; a value above 0 never draws less than a stub of two
// radii, 0 draws no bar. The figures sit in a block at the right edge, in fixed columns so they line up row to row: the
// number (right aligned, `numberChars`), its unit (left aligned, `unitChars`), a middle dot and the time (right aligned,
// `timeChars`). Chart-value, tabular figures (`--rz-tv-figures-table`); number and unit in text/primary, dot and time in
// text/secondary. No `time`: the dot and time slots stay empty so the numbers still line up. `muted`: everything in
// text/secondary (a summary row; with value 0 there is no bar). `label` is the accessible name of the whole cell.
const props = withDefaults(
  defineProps<{ value: number; max: number; number: string; unit: string; time?: string; muted?: boolean; numberChars?: number; unitChars?: number; timeChars?: number; label?: string }>(),
  { numberChars: 6, unitChars: 5, timeChars: 6 },
)

const radius = barRadius(HBAR_THICKNESS)
const share = computed(() => (props.max > 0 ? Math.max(0, Math.min(1, props.value / props.max)) : 0))
const style = computed(() => ({
  '--bar-h': `${HBAR_THICKNESS}px`,
  '--bar-r': `${radius}px`,
  '--bar-share': String(share.value),
  '--bar-stub': `${radius * 2}px`,
  '--number-chars': String(props.numberChars),
  '--unit-chars': String(props.unitChars),
  '--time-chars': String(props.timeChars),
}))
</script>

<template>
  <div class="rz-bar-cell" :style="style" role="img" :aria-label="props.label ?? `${props.number} ${props.unit}${props.time ? `, ${props.time}` : ''}`">
    <div class="track" aria-hidden="true"><div v-if="props.value > 0" class="bar" /></div>
    <div class="figures" :class="{ muted: props.muted }" aria-hidden="true">
      <span class="num">{{ props.number }}</span>
      <span class="unit">{{ props.unit }}</span>
      <span class="dot">{{ props.time ? '·' : '' }}</span>
      <span class="time">{{ props.time }}</span>
    </div>
  </div>
</template>

<style scoped>
.rz-bar-cell {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-md);
  width: 100%;
  min-width: 0;
  height: var(--bar-h);
  font: var(--rz-tv-type-chart-value);
}
.track {
  flex: 1;
  min-width: 0;
  height: 100%;
}
.bar {
  width: max(calc(var(--bar-share) * 100%), var(--bar-stub));
  height: 100%;
  background: var(--rz-color-text-secondary);
  border-radius: 0 var(--bar-r) var(--bar-r) 0;
}
/* Fixed columns in ch (a tabular digit is exactly 1 ch; unit letters average 0.88 ch; the time column has 10% slack for the h and m letters), so every row's figures share the same edges. */
.figures {
  flex: none;
  display: grid;
  grid-template-columns: calc(var(--number-chars) * 1ch) calc(var(--unit-chars) * 0.88ch) 1ch calc(var(--time-chars) * 1.1ch);
  column-gap: var(--rz-spacing-2xs);
  align-items: baseline;
  font-variant-numeric: var(--rz-tv-figures-table);
  white-space: nowrap;
  color: var(--rz-color-text-primary);
}
.num,
.time {
  text-align: end;
}
.dot,
.time {
  color: var(--rz-color-text-secondary);
}
.dot {
  text-align: center;
}
.figures.muted,
.figures.muted .dot,
.figures.muted .time {
  color: var(--rz-color-text-secondary);
}
</style>
