<script setup lang="ts">
import StatusIcon from '../status/StatusIcon.vue'

// Inventory: "Attention count card" (Card). The hero of a queue slide: two or three counts of things
// waiting for a person (Operations), one row each, in one card. Row: the count in Geist
// Bold 136 (KPI primary value role), the status icon, then the label in Geist Medium 32 (card title role). The count leads so it reads
// first from across the room.
// Status economy: a count above 0 shows the warning icon and the warning content color (it needs a
// person). A 0 is neutral and muted: dash icon, text/secondary count, no green and no check.
// Same frame as the Fact card: gradient surface, 1 px border/subtle, radius/lg, elevation/card, rows
// split the height evenly with faint data/axis hairlines. The count column is a fixed 144 px (fixed
// geometry: two digits fit), counts right aligned against the icon and label, so a one-digit count never floats away from its label so the labels stay on one left edge in every state.
export interface AttentionRow {
  label: string
  count: number
}
const props = defineProps<{ rows: AttentionRow[] }>()
</script>

<template>
  <section class="rz-attention-card">
    <div v-for="r in props.rows" :key="r.label" class="row" :class="{ zero: r.count === 0 }">
      <span class="count">{{ r.count }}</span>
      <StatusIcon :status="r.count > 0 ? 'warning' : 'neutral'" :size="48" :label="r.count > 0 ? 'Needs attention' : undefined" />
      <span class="label">{{ r.label }}</span>
    </div>
  </section>
</template>

<style scoped>
.rz-attention-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 0 var(--rz-spacing-xl);
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
.row {
  flex: 1;
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-md);
  min-width: 0;
}
.row + .row {
  border-top: 2px solid var(--rz-color-data-axis);
}
.count {
  flex: none;
  width: 144px;
  text-align: right;
  font: var(--rz-tv-type-kpi-primary-value);
  letter-spacing: var(--rz-tv-tracking-kpi-value);
  color: var(--rz-color-status-warning-content);
}
.label {
  min-width: 0;
  font: var(--rz-tv-type-card-title);
  color: var(--rz-color-text-primary);
}
.zero .count,
.zero .label {
  color: var(--rz-color-text-secondary);
}
</style>
