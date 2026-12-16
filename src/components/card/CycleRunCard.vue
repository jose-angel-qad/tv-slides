<script setup lang="ts">
import { computed } from 'vue'
import ProgressBar from '../data-display/ProgressBar.vue'
import MaterialIcon, { type MaterialIconName } from '../icon/MaterialIcon.vue'
import StatusIcon from '../status/StatusIcon.vue'
import { STATUS_CONTENT_COLOR } from '../status/status'
import { formatCount } from '../../utils/format'

// Inventory: "Cycle run card" (Card). The run of a Cycles-type slide in one full-width card, ONE line (Run (Fast
// Cycles); Cycles and Shift (Fast Cycles) later). Left: product name (card-title, wraps) and its code (body,
// text/secondary); then, on the same line, run progress (ProgressBar sm, 320 px, the progress bar of the approved slides) with the count right next to it
// ("87 of 120 batches": the done count body-strong, the rest body text/secondary; no unit word when the run has
// none). Right: a clock icon (text/secondary), "Avg. cycle",
// the average (chart-value, tabular figures), then "Target 3:30" (body, text/secondary). The average takes the status
// when it is past the target: its icon (warning past T, negative past T + grace) replaces the clock and the value
// takes the status content color. No target: "Avg. cycle 3:24" alone. No finished cycle: `average` null shows "–"; `average` left out hides the whole group (a strip with only a name).
// The slide formats the times WITH their units, one style in all three cycle slides ("38m", "3m 24s"; formatDuration in
// Cycles, formatCycleTime in Fast Cycles) and decides the status.
// Card style: surface gradient, 1 px border/subtle, radius/lg, elevation/card.
// `strip` (off by default): the frameless form for a group row of a Data table (Shift (Fast Cycles), one strip per
// product): no border, background or shadow (the table is the container), the table's own inline padding. The
// progress is optional: it shows only when `completed` and `planned` are both given, so a strip without a planned
// quantity is just product | average and target.
// `fact` (optional): a generic right group, icon (text/secondary) + label + value, used instead of the cycle average
// (Operations: clock, "Time left", "7h 5m"). With `fact` the "Avg. cycle" group is not drawn. `value` left out shows the
// label alone ("Run complete"); `icon` left out draws no icon.
const props = defineProps<{
  product: string
  code?: string
  completed?: number
  planned?: number
  unit?: { singular: string; plural: string }
  /** Average cycle time, already formatted. Null: no finished cycle ("–"). */
  average?: string | null
  /** Target cycle time, already formatted. */
  target?: string
  averageStatus?: 'warning' | 'negative'
  averageStatusLabel?: string
  /** Frameless form for a group row of a Data table. */
  strip?: boolean
  /** Generic right group in place of the average (Operations: time left). */
  fact?: { label: string; value?: string; icon?: MaterialIconName }
}>()
const unitName = computed(() => (props.unit ? (props.planned === 1 ? props.unit.singular : props.unit.plural) : ''))
const hasProgress = computed(() => props.completed != null && props.planned != null)
</script>

<template>
  <section class="rz-cycle-run-card" :class="{ strip: props.strip }" :aria-label="props.product">
    <h2 class="product">{{ props.product }}<span v-if="props.code" class="code">{{ props.code }}</span></h2>
    <div v-if="hasProgress" class="progress-line">
      <div class="progress"><ProgressBar size="sm" :value="props.completed!" :max="props.planned!" /></div>
      <span class="count"><strong>{{ formatCount(props.completed!) }}</strong> of {{ formatCount(props.planned!) }}{{ unitName ? ` ${unitName}` : '' }}</span>
    </div>
    <div v-if="props.fact" class="avg">
      <MaterialIcon v-if="props.fact.icon" class="clock" :name="props.fact.icon" :size="32" />
      <span class="label">{{ props.fact.label }}</span>
      <span v-if="props.fact.value" class="value fact-value">{{ props.fact.value }}</span>
    </div>
    <div v-else-if="props.average !== undefined" class="avg" :style="props.averageStatus ? { color: STATUS_CONTENT_COLOR[props.averageStatus] } : undefined">
      <StatusIcon v-if="props.averageStatus" :status="props.averageStatus" :size="32" :label="props.averageStatusLabel" />
      <MaterialIcon v-else class="clock" name="schedule" :size="32" />
      <span class="label">Avg. cycle</span>
      <span class="value" :class="{ tinted: props.averageStatus }">{{ props.average ?? '–' }}</span>
      <template v-if="props.target">
        <span class="dot" aria-hidden="true">•</span>
        <span class="label">Target <span class="target-value">{{ props.target }}</span></span>
      </template>
    </div>
  </section>
</template>

<style scoped>
.rz-cycle-run-card {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-xl);
  padding: var(--rz-spacing-xs) var(--rz-spacing-xl);
  border: 1px solid var(--rz-color-border-subtle); /* rz-raw: 1 px card border, the card style */
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
.rz-cycle-run-card.strip {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: none;
  box-shadow: none;
}
.product {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--rz-spacing-sm);
  min-width: 0;
  margin: 0;
  font: var(--rz-tv-type-card-title);
  letter-spacing: var(--rz-tv-tracking-card-title);
  color: var(--rz-color-text-primary);
}
.code {
  font: var(--rz-tv-type-body);
  letter-spacing: normal;
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
.progress-line {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-md);
  flex: none;
}
.progress {
  flex: none;
  width: 320px; /* rz-raw: fixed geometry, the progress track reads as a bar, not a line */
}
.count {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
.count strong {
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
}
.avg {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-xs);
  flex: none;
  margin-left: auto;
  white-space: nowrap;
}
.clock {
  color: var(--rz-color-text-secondary);
}
.label,
.dot {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.value {
  font: var(--rz-tv-type-chart-value);
  font-variant-numeric: var(--rz-tv-figures-table);
  color: var(--rz-color-text-primary);
}
.target-value {
  /* Same emphasis as the average value: only the number, the "Target" label stays regular. */
  font: var(--rz-tv-type-chart-value);
  font-variant-numeric: var(--rz-tv-figures-table);
  color: var(--rz-color-text-primary);
}
.value.fact-value {
  /* Proportional figures: a time left is not a table column. */
  font-variant-numeric: normal;
}
.value.tinted {
  color: inherit;
}
</style>
