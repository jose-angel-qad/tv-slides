<script setup lang="ts">
import MaterialIcon, { type MaterialIconName } from '../icon/MaterialIcon.vue'
// Inventory: "Chart legend item" (Data viz). Swatch + label, Inter Regular 28/34 in text/secondary.
// Types match the Hourly bar states, plus Target (the dashed target line, in text/secondary) and Overrun
// (status/warning/fill square: Cycles' bar past its target, inside the grace period), and Skipped (a short
// text/secondary base mark: a history slot with no value, e.g. a rejected cycle).
export type LegendType = 'on-target' | 'below-target' | 'in-progress' | 'target' | 'overrun' | 'skipped' | 'icon' | 'past-grace'
// Type `icon` shows a Material icon (`icon`, 24 px, in `color`) instead of a swatch: asset states (Active, Inactive).
const props = defineProps<{ type: LegendType; label: string; icon?: MaterialIconName; color?: string }>()
</script>

<template>
  <li class="rz-legend-item">
    <MaterialIcon v-if="props.type === 'icon' && props.icon" :name="props.icon" :size="24" :style="{ color: props.color }" />
    <span v-else class="swatch" :class="props.type" aria-hidden="true" />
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
.target {
  width: 32px;
  height: 4px;
  border-radius: 0;
  background: repeating-linear-gradient(90deg, var(--rz-color-text-secondary) 0 12px, transparent 12px 20px);
}
</style>
