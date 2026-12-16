<script setup lang="ts">
import MaterialIcon, { type MaterialIconName } from '../icon/MaterialIcon.vue'
import ProblemMarker from './ProblemMarker.vue'
// Inventory: "Chart legend item" (Data viz). Swatch + label, Inter Regular 28/34 in text/secondary.
// Types match the Hourly bar states, plus Target (the dashed target line, in text/secondary) and Overrun
// (status/warning/fill square: Cycles' bar past its target, inside the grace period), and Skipped (a short
// text/secondary base mark: a history slot with no value, e.g. a rejected cycle).
// Type `category`: a plain square in `swatchColor` (a category color, e.g. a problem type). Type `marker`: the Problem marker
// (`shape` circle or asterisk, text/secondary unless `swatchColor`), for a key about shapes (planned or not).
export type LegendType = 'on-target' | 'below-target' | 'in-progress' | 'target' | 'overrun' | 'skipped' | 'icon' | 'past-grace' | 'category' | 'marker' | 'spec' | 'target-strong'
// Types `spec` (a solid 2 px text/secondary line, a spec limit) and `target-strong` (the dashed line in text/primary, the Target of a
// control chart): X-Bar R and the SPC dashboard.
// Type `icon` shows a Material icon (`icon`, 24 px, in `color`) instead of a swatch: asset states (Active, Inactive).
const props = defineProps<{ type: LegendType; label: string; icon?: MaterialIconName; color?: string; shape?: 'circle' | 'asterisk'; swatchColor?: string }>()
</script>

<template>
  <li class="rz-legend-item">
    <MaterialIcon v-if="props.type === 'icon' && props.icon" :name="props.icon" :size="24" :style="{ color: props.color }" />
    <ProblemMarker v-else-if="props.type === 'marker'" :shape="props.shape" :color="props.swatchColor ?? 'var(--rz-color-text-secondary)'" />
    <span v-else class="swatch" :style="props.type === 'category' ? { background: props.swatchColor } : undefined" :class="props.type" aria-hidden="true" />
    <span>{{ props.label }}</span>
  </li>
</template>

<style scoped>
.rz-legend-item {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-xs);
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
.swatch {
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 6px;
}
.on-target {
  background: var(--rz-color-data-neutral);
}
.below-target {
  background: var(--rz-color-status-negative-content);
}
.in-progress {
  background: repeating-linear-gradient(
    -45deg,
    var(--rz-color-data-neutral) 0 4px,
    color-mix(in srgb, var(--rz-color-data-neutral) 22%, transparent) 4px 8px
  );
}
.overrun {
  background: var(--rz-color-status-warning-fill);
}
.past-grace {
  background: var(--rz-color-status-negative-fill);
}
.skipped {
  align-self: flex-end;
  height: 4px; /* rz-raw: fixed geometry, the mark of MiniHourlyBars */
  margin-bottom: var(--rz-spacing-3xs);
  border-radius: 0;
  background: var(--rz-color-text-secondary);
}
.spec {
  width: 32px; /* rz-raw: fixed geometry, same swatch length as the target line */
  height: 2px; /* rz-raw: fixed geometry, the spec line is 2 px in the chart */
  border-radius: 0;
  background: var(--rz-color-text-secondary);
}
.target-strong {
  width: 32px; /* rz-raw: fixed geometry, same swatch length as the target line */
  height: 4px; /* rz-raw: fixed geometry, same as the target swatch */
  border-radius: 0;
  /* rz-raw: fixed geometry, same dash pattern as the target swatch */
  background: repeating-linear-gradient(90deg, var(--rz-color-text-primary) 0 12px, transparent 12px 20px);
}
.target {
  width: 32px;
  height: 4px;
  border-radius: 0;
  background: repeating-linear-gradient(90deg, var(--rz-color-text-secondary) 0 12px, transparent 12px 20px);
}
</style>
