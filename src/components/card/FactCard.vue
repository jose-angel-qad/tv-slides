<script setup lang="ts">
import StatusIcon from '../status/StatusIcon.vue'
import { STATUS_CONTENT_COLOR, type Status } from '../status/status'

// Inventory: "Fact card" (Card). Two to four secondary facts in one card, next to a hero tile, when
// each fact is a value plus one line of context (OEE and its target, cycle time and units per hour,
// quality and reworked units). One card instead of a row of Stat tiles: the facts read as one group
// and the hero keeps its width.
// Same frame as the tiles: 380 px tall (fills its grid cell), gradient surface, 1 px border/subtle,
// radius/lg, elevation/card. Rows split the height evenly, separated by space only (BRAND-08). Row: label in Inter 28 (body, text/secondary); value in Geist Medium 44 (KPI primary
// unit role) with its context after it in Inter 28 (body, text/secondary).
// Status economy: a fact shows a status only when it is set (warning, negative, or positive when it beats its target),
// with the icon before the value (same slot and size for every status) and the value in status/{status}/content.
// On-target facts stay neutral: no icon, no color.
export interface Fact {
  label: string
  value: string
  /** Context after the value, for example "Target 80%" or "35.3 units/h". */
  detail?: string
  status?: Status
  /** Accessible status name, for example "Below target". */
  statusLabel?: string
}

// layout="columns" (off by default): the facts side by side, each one a column (label, value, detail under the value), centered in the card and separated by a vertical hairline (data/axis). For a wide, short card with two or three facts.
// layout="list" (off by default): one row per fact across the full width, the label at the left and
// the value at the right on one column (right aligned, the detail as a second line under it), rows
// spread evenly and separated by faint hairlines (data/axis). For a card wider than its content.
// detailBelow (off by default): the context always sits on its own line under the value, in every layout but
// `list`. Without it a stacked fact puts the detail after the value when the card is wide enough and wraps
// it under otherwise, so one scenario can read differently from another.
// compact (off by default): a small secondary card for a top row: padding sm / md, label over the value in the
// chart value role (32 / 36) with its context after it, status icon 32 px, one centered fact that hugs its content
// (nowrap). Use one card per fact. Shift (Fast Cycles) uses three.
const props = withDefaults(defineProps<{ facts: Fact[]; layout?: 'stacked' | 'list' | 'columns'; detailBelow?: boolean; compact?: boolean }>(), {
  layout: 'stacked',
  detailBelow: false,
  compact: false,
})
const attention = (f: Fact) => !!f.status && f.status !== 'neutral'
const tone = (f: Fact) => (f.status && f.status !== 'neutral' ? STATUS_CONTENT_COLOR[f.status] : undefined)
</script>

<template>
  <section class="rz-fact-card" :class="{ list: props.layout === 'list', columns: props.layout === 'columns', below: props.detailBelow, compact: props.compact }">
    <div v-for="f in props.facts" :key="f.label" class="fact">
      <span class="label">{{ f.label }}</span>
      <span class="line">
        <span class="headline">
          <StatusIcon v-if="attention(f)" class="icon" :status="f.status!" :size="props.compact ? 32 : 40" :label="f.statusLabel" />
          <span class="value" :style="{ color: attention(f) ? tone(f) : undefined }">{{ f.value }}</span>
        </span>
        <span v-if="f.detail" class="detail">{{ f.detail }}</span>
      </span>
    </div>
  </section>
</template>

<style scoped>
.rz-fact-card {
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  gap: var(--rz-spacing-sm);
  min-width: 0;
  min-height: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl);
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
.fact {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.label,
.detail {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.line {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  column-gap: var(--rz-spacing-sm);
}
/* Transparent wrapper outside the list layout, so stacked and columns keep their flow. */
.headline {
  display: contents;
}
.icon {
  align-self: center;
  /* 8 px to the value instead of the 16 px line gap. */
  margin-right: calc(var(--rz-spacing-2xs) - var(--rz-spacing-sm));
}
.value {
  font: var(--rz-tv-type-kpi-primary-unit);
  color: var(--rz-color-text-primary);
  white-space: nowrap;
}

/* List layout: label left, value column right, hairlines between rows. */
.list {
  justify-content: space-between;
  gap: 0;
  padding-top: 0;
  padding-bottom: 0;
}
.list .fact {
  flex: 1;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: var(--rz-spacing-md);
}
.list .label {
  flex: none;
}
.list .fact + .fact {
  border-top: 2px solid var(--rz-color-data-axis);
}
.list .line {
  flex-direction: column;
  align-items: flex-end;
  flex-wrap: nowrap;
}
/* The icon sits before the value on the same line (the value column is right aligned). */
.list .headline {
  display: inline-flex;
  align-items: center;
  gap: var(--rz-spacing-2xs);
}
.list .icon {
  margin-right: 0;
}

/* detailBelow: the detail takes its own line under the value. */
.below .detail {
  flex-basis: 100%;
}

/* Columns layout: facts side by side, content centered in each column. */
.columns {
  flex-direction: row;
  justify-content: stretch;
  gap: 0;
  padding-left: 0;
  padding-right: 0;
}
.columns .fact {
  flex: 1;
  justify-content: center;
  padding: 0 var(--rz-spacing-xl);
}
.columns .fact + .fact {
  border-left: 2px solid var(--rz-color-data-axis);
}
.columns .line {
  flex-wrap: wrap;
  align-items: center;
}
/* The context sits under the value, and the status icon stays on the value's line. */
.columns .detail {
  flex-basis: 100%;
}

/* Compact: one small fact in a top row card. */
.compact {
  justify-content: center;
  gap: 0;
  padding: var(--rz-spacing-sm) var(--rz-spacing-md);
}
.compact .line {
  flex-wrap: nowrap;
  column-gap: var(--rz-spacing-xs);
}
.compact .value {
  font: var(--rz-tv-type-chart-value);
}
.compact .detail {
  white-space: nowrap;
}
</style>
