<script setup lang="ts">
import StatusIcon from '../status/StatusIcon.vue'
import { computed } from 'vue'
import { STATUS_CONTENT_COLOR, STATUS_SUBTLE_BORDER_COLOR, STATUS_SUBTLE_COLOR, type Status } from '../status/status'

// Inventory: "Metric cell" (Table). The row hero of a multiple location table: the one value that
// answers the slide's question, in a compact container instead of a larger font (pilot review).
// surface/raised, radius/md. Line 1: the row's only status icon (32 px) and the value in Geist
// SemiBold 32 (chart value, tabular figures). Line 2: its target in Inter 28 (body), text/secondary.
// Warning and negative values take status/{status}/content; positive keeps text/primary (the icon
// carries the color), like the Status value. It fills its column, so cells line up as one column.
// `reserveIcon` keeps the icon slot empty on rows without a status. Place it right after the location name. Other cells in the row stay plain text.
// `tint` (Run (Fast Cycles) "This run"): the container takes the status subtle fill and subtle-border instead of
// surface/raised, so the answer reads from across the room. Without a status the tint is the informational blue
// (status/info/subtle, the neutral good state); warning and negative take their own subtle tokens.
// `fixed`: a fixed width (176 px) instead of filling the column, left aligned: icon 32 + gap + "120%" in the value role (OEE has no cap, so three digits and the percent sign) + the cell's inline padding. The Fast Cycles OEE column is wider than the badge on purpose (its header carries the target).
// `size="compact"` (default "cell"): a denser badge for a table that is tight on height (Shift (Fast Cycles) with 6
// assets): vertical padding 2xs instead of xs, so it keeps clear margin to the row's top and bottom edges. Same value
// role, icon and tint as the cell; the slide picks it from its row count.
const props = defineProps<{
  size?: 'cell' | 'compact'
  value: string
  /** Second line, for example "Target 80%". */
  target?: string
  status?: Status
  /** Accessible status name, for example "Below target". */
  label?: string
  /** Value and target on one line, for dense rows (12 assets). */
  inline?: boolean
  /** Status subtle fill and border on the container (info blue without a status). */
  tint?: boolean
  /** Neutral badge: surface/subtle gradient and a border/subtle border, no status color (the fine state). */
  soft?: boolean
  /** Fixed width, left aligned in its column: fits the 32 px icon and the longest value ("120%") with the cell padding, so a short value never leaves a wide empty badge. Same in `compact`. */
  fixed?: boolean
  /** Keep the 32 px icon slot when there is no status, so values of rows with and without an icon line up. */
  reserveIcon?: boolean
}>()
const tintStyle = computed(() =>
  props.tint
    ? props.status === 'warning' || props.status === 'negative'
      ? { background: STATUS_SUBTLE_COLOR[props.status], borderColor: STATUS_SUBTLE_BORDER_COLOR[props.status] }
      : { background: 'var(--rz-color-status-info-subtle)', borderColor: 'var(--rz-color-status-info-subtle-border)' }
    : undefined,
)
const color = () =>
  props.status === 'warning' || props.status === 'negative' ? STATUS_CONTENT_COLOR[props.status] : undefined
</script>

<template>
  <div class="rz-metric-cell" :class="{ inline: props.inline, compact: props.size === 'compact', tinted: props.tint, soft: props.soft, fixed: props.fixed }" :style="tintStyle">
    <span class="value" :style="{ color: color() }">
      <StatusIcon v-if="props.status" :status="props.status" :size="32" :label="props.label" />
      <span v-else-if="props.reserveIcon" class="icon-slot" aria-hidden="true" />
      <span>{{ props.value }}</span>
    </span>
    <span v-if="props.target" class="target">{{ props.target }}</span>
  </div>
</template>

<style scoped>
.rz-metric-cell {
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  min-width: 0;
  padding: var(--rz-spacing-xs) var(--rz-spacing-sm);
  border-radius: var(--rz-radius-md);
  background: var(--rz-color-surface-raised);
}
.rz-metric-cell.tinted {
  border: 1px solid; /* rz-raw: 1 px subtle border, as the Run status badge */
}
.rz-metric-cell.soft {
  border: 1px solid var(--rz-color-border-subtle); /* rz-raw: 1 px subtle border, as the tinted cell */
  background: var(--rz-gradient-surface-subtle);
}
.rz-metric-cell.fixed {
  width: 176px; /* rz-raw: fixed geometry, 32 icon + 8 gap + about 88 for "120%" in the value role + 2 x 16 padding, with room to spare */
  align-self: flex-start;
}
.rz-metric-cell.inline {
  flex-direction: row;
  align-items: center;
  gap: var(--rz-spacing-sm);
  padding-top: var(--rz-spacing-3xs);
  padding-bottom: var(--rz-spacing-3xs);
}
.value {
  display: inline-flex;
  align-items: center;
  gap: var(--rz-spacing-2xs);
  white-space: nowrap;
  font: var(--rz-tv-type-chart-value);
  font-variant-numeric: var(--rz-tv-figures-table);
  color: var(--rz-color-text-primary);
}
.icon-slot {
  flex: none;
  width: 32px; /* rz-raw: fixed geometry, the status icon slot */
  height: 32px; /* rz-raw: fixed geometry, the status icon slot */
}
.target {
  /* Wraps inside the cell instead of running past it. */
  min-width: 0;
  font: var(--rz-tv-type-body);
  font-variant-numeric: var(--rz-tv-figures-table);
  color: var(--rz-color-text-secondary);
  overflow-wrap: anywhere;
}
.rz-metric-cell.compact {
  padding-top: var(--rz-spacing-2xs);
  padding-bottom: var(--rz-spacing-2xs);
}
</style>
