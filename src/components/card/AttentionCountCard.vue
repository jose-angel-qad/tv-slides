<script setup lang="ts">
import MaterialIcon, { type MaterialIconName } from '../icon/MaterialIcon.vue'
import StatusBand from '../status/StatusBand.vue'
import StatusIcon from '../status/StatusIcon.vue'
import type { FillStatus } from '../status/status'

// Inventory: "Attention count card" (Card). The hero of a queue slide: up to three counts of things waiting for a
// person (Operations), one row each, in one card.
// Top to bottom: the title (chart-title role, 36 px, the one size for container titles), an optional Status band
// (full bleed, the slide's one primary feedback, in words) and the rows.
// Row: the count in Geist Bold 136 (KPI primary value role) so it reads first from across the room, the warning icon,
// the row's identity icon (outlined, text/secondary) and the label in the card title role. A count above 0 shows the
// warning icon and the warning content color (it needs a person). A 0 shows "None" in text/secondary, no icon, no green
// and no check (status economy).
// Rows have one fixed height, a third of the body whatever the number of rows: with fewer rows the card keeps its size
// and the empty space stays at the bottom (no stretching, no filler).
// Same frame as the Fact card: gradient surface, 1 px border/subtle, radius/lg, elevation/card, faint data/axis
// hairlines between rows. The count column is a fixed 144 px (fixed geometry: three digits fit), counts right
// aligned, so the labels stay on one left edge in every state.
export interface AttentionRow {
  label: string
  count: number
  /** Identity icon of the row (flag, assignment, build). */
  icon?: MaterialIconName
}
const props = defineProps<{
  rows: AttentionRow[]
  title?: string
  band?: { status: FillStatus; text: string }
}>()
</script>

<template>
  <section class="rz-attention-card" :aria-label="props.title">
    <h2 v-if="props.title" class="title">{{ props.title }}</h2>
    <StatusBand v-if="props.band" class="band" :status="props.band.status" :text="props.band.text" />
    <div class="rows">
      <div v-for="r in props.rows" :key="r.label" class="row" :class="{ zero: r.count === 0 }">
        <span class="count">{{ r.count > 0 ? r.count : 'None' }}</span>
        <span class="status-slot">
          <StatusIcon v-if="r.count > 0" status="warning" :size="48" label="Needs attention" />
        </span>
        <MaterialIcon v-if="r.icon" class="identity" :name="r.icon" :size="40" />
        <span class="label">{{ r.label }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rz-attention-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--rz-color-border-subtle); /* rz-raw: 1 px card border, the card style */
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
.title {
  flex: none;
  margin: 0;
  padding: var(--rz-spacing-xl) var(--rz-spacing-xl) var(--rz-spacing-md);
  font: var(--rz-tv-type-chart-title);
  letter-spacing: var(--rz-tv-tracking-card-title);
  color: var(--rz-color-text-primary);
}
.rows {
  flex: 1;
  min-height: 0;
  display: grid;
  /* Three fixed slots, a third of the body each; fewer rows leave the empty slots at the bottom. */
  grid-template-rows: repeat(3, minmax(0, 1fr));
  padding: 0 var(--rz-spacing-xl);
}
.row {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-md);
  min-width: 0;
}
.row + .row {
  border-top: 2px solid var(--rz-color-data-axis); /* rz-raw: 2 px hairline between rows, same as the Fact card list */
}
.count {
  flex: none;
  width: 144px; /* rz-raw: fixed geometry, three digits fit */
  text-align: right;
  font: var(--rz-tv-type-kpi-primary-value);
  letter-spacing: var(--rz-tv-tracking-kpi-value);
  color: var(--rz-color-status-warning-content);
}
.status-slot {
  flex: none;
  width: 48px; /* rz-raw: fixed geometry, the 48 px warning icon slot, empty when the count is 0 */
  height: 48px; /* rz-raw: fixed geometry, same slot height */
  display: inline-flex;
}
.identity {
  flex: none;
  color: var(--rz-color-text-secondary);
}
.label {
  min-width: 0;
  font: var(--rz-tv-type-card-title);
  color: var(--rz-color-text-primary);
}
.zero .count {
  font: var(--rz-tv-type-card-title);
  letter-spacing: normal;
  color: var(--rz-color-text-secondary);
}
</style>
