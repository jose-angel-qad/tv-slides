<script setup lang="ts">
import { computed } from 'vue'
import { AXIS_STROKE, BAND_NEGATIVE_SOFT, BAND_WARNING_SOFT, CYCLE_LABEL_GUTTER, TARGET_STROKE } from './chartGeometry'

// Inventory: "Cycle target guides" (Data viz). The target line and the two zones of a Cycles table, drawn once as
// continuous layers through the whole table (header through the last row, skipping rows a Data table lists in
// `overlayBreaks`), at the scale shared with Cycle bars. Put it in a Data table overlay slot for the chart column:
// `part="zone"` in the underlay and `part="line"` in the overlay.
// - zone: the overrun zone [T, T + grace] in status/warning/content at 14% and the past-grace zone [T + grace, end of
//   the column] in status/negative/content at 9% (the approved soft band tints, chartGeometry), behind the bars. With
//   no grace the red zone starts at T. No labels, no grace line: the legend writes the grace value once.
// - line: the zero axis (data/axis, 2 px) and ONE dashed target line at T (text/secondary, 3 px, dash 12 / 8, the
//   shared target line), over the bars. The column header carries the value with the same dash style as key.
// Same right gutter as Cycle bars (CYCLE_LABEL_GUTTER), so every x matches. The red zone runs through the gutter and
// the column padding to the column edge (`--layer-pad-r`, set by the Data table overlay). Without a target: nothing.
const props = withDefaults(
  defineProps<{
    part: 'zone' | 'line'
    /** Target cycle duration T in minutes. */
    target?: number | null
    /** Grace period after T in minutes. */
    grace?: number
    /** Right end of the track in minutes (cycleScaleMax). */
    max: number
  }>(),
  { grace: 0 },
)
const pct = (v: number) => Math.max(0, Math.min(100, (v / props.max) * 100))
const vars = computed(() => ({
  '--gutter': `${CYCLE_LABEL_GUTTER}px`,
  '--line-w': `${TARGET_STROKE}px`,
  '--axis': `${AXIS_STROKE}px`,
  '--warn': `color-mix(in srgb, var(--rz-color-status-warning-content) ${BAND_WARNING_SOFT}%, transparent)`,
  '--neg': `color-mix(in srgb, var(--rz-color-status-negative-content) ${BAND_NEGATIVE_SOFT}%, transparent)`,
}))
</script>

<template>
  <div class="rz-cycle-guides" :style="vars" aria-hidden="true">
    <template v-if="props.target && props.part === 'zone'">
      <div v-if="props.grace" class="zone warn" :style="{ left: `${pct(props.target)}%`, width: `${pct(props.target + props.grace) - pct(props.target)}%` }" />
      <div class="zone neg" :style="{ left: `${pct(props.target + props.grace)}%` }" />
    </template>
    <template v-if="props.part === 'line'">
      <div class="axis" />
      <div v-if="props.target" class="line" :style="{ left: `${pct(props.target)}%` }" />
    </template>
  </div>
</template>

<style scoped>
.rz-cycle-guides {
  position: absolute;
  inset: 0 var(--gutter) 0 0;
}
.zone {
  position: absolute;
  top: 0;
  bottom: 0;
}
.zone.warn {
  background: var(--warn);
}
.zone.neg {
  right: calc(-1 * (var(--gutter) + var(--layer-pad-r, 0px)));
  background: var(--neg);
}
.axis {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: var(--axis);
  background: var(--rz-color-data-axis);
}
.line {
  position: absolute;
  top: 0;
  bottom: 0;
  width: var(--line-w);
  margin-left: calc(var(--line-w) / -2);
  background: repeating-linear-gradient(180deg, var(--rz-color-text-secondary) 0 12px, transparent 12px 20px);
}
</style>
