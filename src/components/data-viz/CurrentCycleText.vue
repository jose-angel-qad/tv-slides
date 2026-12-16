<script setup lang="ts">
import { computed } from 'vue'
import MaterialIcon, { type MaterialIconName } from '../icon/MaterialIcon.vue'
import StatusIcon from '../status/StatusIcon.vue'

// Inventory: "Current cycle text" (Data viz). The open cycle of one asset as ONE short text, no bar, no target line, no
// zones, no second time (Run and Shift (Fast Cycles), user decisions 2026-12-16). Fixed 32 px icon slot, then the
// primary text (chart-value, tabular figures), one line. States, in this priority:
//   1. no cycle running (`idle`): muted "No cycle running".
//   2. no product or rejected (`message`): muted text with its icon.
//   3. no target for the product: neutral, the elapsed time.
//   4. elapsed <= T: neutral, no icon, "{left} left".
//   5. T < elapsed <= T + grace: warning, triangle icon, "{over} overrun" in warning content.
//   6. elapsed > T + grace: critical, octagon icon, "{over} overrun" in negative content. With no
//      grace (0) any overrun goes straight to critical.
// Times come formatted by the slide (`format`); T, grace and elapsed share one unit (seconds).
const props = withDefaults(
  defineProps<{
    /** Elapsed time of the open cycle. Undefined when there is none to judge (see `muted`). */
    elapsed?: number
    /** T, the product's effective target. Null: no target. */
    target?: number | null
    grace?: number
    format: (value: number) => string
    /** Muted state text (no cycle running, no product, rejected) and its optional icon. */
    muted?: { text: string; icon?: MaterialIconName }
  }>(),
  { grace: 0 },
)
const view = computed(() => {
  const e = props.elapsed
  if (props.muted || e == null) return null
  if (!props.target) return { tone: 'neutral' as const, primary: props.format(e), word: '' }
  if (e <= props.target) return { tone: 'neutral' as const, primary: props.format(props.target - e), word: 'left' }
  const tone = e <= props.target + props.grace ? ('warning' as const) : ('negative' as const)
  return { tone, primary: props.format(e - props.target), word: 'overrun' }
})
</script>

<template>
  <div v-if="!view" class="rz-current-cycle muted">
    <MaterialIcon v-if="props.muted?.icon" class="icon" :name="props.muted.icon" :size="32" />
    <span v-else class="icon" aria-hidden="true" />
    <span class="text">{{ props.muted?.text ?? 'No cycle running' }}</span>
  </div>
  <div v-else class="rz-current-cycle" :class="view.tone">
    <StatusIcon v-if="view.tone !== 'neutral'" class="icon" :status="view.tone" :size="32" :label="view.tone === 'warning' ? 'Overrun, within the grace period' : props.grace ? 'Overrun, past the grace period' : 'Overrun'" />
    <span v-else class="icon" aria-hidden="true" />
    <span class="primary"><span class="num">{{ view.primary }}</span><span v-if="view.word" class="word">{{ view.word }}</span></span>
  </div>
</template>

<style scoped>
.rz-current-cycle {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-xs);
  min-width: 0;
  color: var(--rz-color-text-secondary);
}
.icon {
  flex: none;
  width: 32px; /* rz-raw: fixed geometry, the status icon slot, reserved so every primary text starts at one x */
  height: 32px; /* rz-raw: fixed geometry, the status icon slot */
}
.primary {
  display: inline-flex;
  white-space: nowrap;
  align-items: baseline;
  gap: var(--rz-spacing-xs);
}
.num {
  font: var(--rz-tv-type-chart-value);
  font-variant-numeric: var(--rz-tv-figures-table);
  color: var(--rz-color-text-primary);
}
.word {
  font: var(--rz-tv-type-content);
}
.warning,
.warning .num {
  color: var(--rz-color-status-warning-content);
}
.negative,
.negative .num {
  color: var(--rz-color-status-negative-content);
}
.muted .text {
  font: var(--rz-tv-type-body);
}
</style>
