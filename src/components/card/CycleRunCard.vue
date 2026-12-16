<script setup lang="ts">
import { computed } from 'vue'
import ProgressBar from '../data-display/ProgressBar.vue'
import MaterialIcon from '../icon/MaterialIcon.vue'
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
// takes the status content color. `metricTarget` (Run (Fast Cycles) only; the progress track narrows from 320 to 160 px to make room): a second target after the cycle one, "Target cycle 3:30 • Target OEE 80%", the OEE target shared by every asset of the run (written once here, not per row); the cycle target then reads "Target cycle". No target: "Avg. cycle 3:24" alone. No finished cycle: `average` null shows "–"; `average` left out hides the whole group (a strip with only a name).
// The slide formats the times WITH their units, one style in all three cycle slides ("38m", "3m 24s"; formatDuration in
// Cycles, formatCycleTime in Fast Cycles) and decides the status.
// Card style: surface gradient, 1 px border/subtle, radius/lg, elevation/card.
// `strip` (off by default): the frameless form for a group row of a Data table (Shift (Fast Cycles), one strip per
// product): no border, background or shadow (the table is the container), the table's own inline padding. The
// progress is optional: it shows only when `completed` and `planned` are both given, so a strip without a planned
// quantity is just product | average and target.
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
  /** The run's OEE (or OAE) target, already formatted ("80%"). Shown after the cycle target as "Target OEE 80%"; with it, the cycle target reads "Target cycle" so the two never mix. */
  metricTarget?: string
  /** Name of the metric for `metricTarget`, "OEE" (default) or "OAE" (company setting). */
  metricName?: string
  averageStatus?: 'warning' | 'negative'
  averageStatusLabel?: string
  /** Frameless form for a group row of a Data table. */
  strip?: boolean
}>()
const unitName = computed(() => (props.unit ? (props.planned === 1 ? props.unit.singular : props.unit.plural) : ''))
const hasProgress = computed(() => props.completed != null && props.planned != null)
</script>

<template>
  <section class="rz-cycle-run-card" :class="{ strip: props.strip }" :aria-label="props.product">
    <h2 class="product">{{ props.product }}<span v-if="props.code" class="code">{{ props.code }}</span></h2>
    <div v-if="hasProgress" class="progress-line">
      <div class="progress" :class="{ narrow: !!props.metricTarget }"><ProgressBar size="sm" :value="props.completed!" :max="props.planned!" /></div>
      <span class="count"><strong>{{ formatCount(props.completed!) }}</strong> of {{ formatCount(props.planned!) }}{{ unitName ? ` ${unitName}` : '' }}</span>
    </div>
    <div v-if="props.average !== undefined" class="avg" :style="props.averageStatus ? { color: STATUS_CONTENT_COLOR[props.averageStatus] } : undefined">
      <StatusIcon v-if="props.averageStatus" :status="props.averageStatus" :size="32" :label="props.averageStatusLabel" />
      <MaterialIcon v-else class="clock" name="schedule" :size="32" />
      <span class="label">Avg. cycle</span>
      <span class="value" :class="{ tinted: props.averageStatus }">{{ props.average ?? '–' }}</span>
      <template v-if="props.target">
        <span class="dot" aria-hidden="true">•</span>
        <span class="label">{{ props.metricTarget ? 'Target cycle' : 'Target' }} <span class="target-value">{{ props.target }}</span></span>
      </template>
      <template v-if="props.metricTarget">
        <span class="dot" aria-hidden="true">•</span>
        <span class="label">Target {{ props.metricName ?? 'OEE' }} <span class="target-value">{{ props.metricTarget }}</span></span>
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
.progress.narrow {
  width: 160px; /* rz-raw: fixed geometry, narrower track so the second target fits on the same line */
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
.value.tinted {
  color: inherit;
}
</style>
