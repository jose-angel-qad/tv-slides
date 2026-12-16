<script setup lang="ts">
import { computed } from 'vue'
import type { CyclePhase } from '../../slides/_shared/cycleTiming'

// Inventory: "Cycle history cells" (Data viz). The last finished cycles of an asset as one strip of vertical cells
// (taller than wide), read by color alone (no icon inside). Productivity style: the strip's left end is rounded (the
// radius/sm corner on the first slot) and the right end is flat, so the history visibly ends where the current cycle
// begins and finished cycles accumulate to the left. Oldest left, newest right, against the right edge. Color is the
// cycle's phase against its target: within = data/neutral, overrun (past T, inside the grace period) =
// status/warning/fill, past grace = status/negative/fill. Only the cycles you pass are drawn: the slide leaves out
// Rejected and No product, so the next older cycle fills the slot. With fewer cycles than `slots`, the missing
// (oldest) slots are empty outlines (2 px border/subtle, no fill) on the left, so the strip keeps one fixed length.
// Fixed geometry: 22 x 36 px cells, 4 px gap, 12 slots by default. `fill` (Fast Cycles tables): the strip takes the width of its
// cell and the 12 cells share it (wider cells, same 36 px height, never narrower than 22 px).
const props = withDefaults(defineProps<{ cycles: CyclePhase[]; slots?: number; label?: string; fill?: boolean }>(), { slots: 12 })
const shown = computed(() => props.cycles.slice(-props.slots))
const empty = computed(() => Math.max(0, props.slots - shown.value.length))
const FILL: Record<CyclePhase, string> = {
  within: 'var(--rz-color-data-neutral)',
  overrun: 'var(--rz-color-status-warning-fill)',
  'past-grace': 'var(--rz-color-status-negative-fill)',
}
</script>

<template>
  <div class="rz-history-cells" :class="{ fill: props.fill }" role="img" :aria-label="props.label">
    <span v-for="i in empty" :key="`e${i}`" class="cell empty" />
    <span v-for="(c, i) in shown" :key="i" class="cell" :style="{ background: FILL[c] }" />
  </div>
</template>

<style scoped>
.rz-history-cells {
  display: flex;
  gap: 4px; /* rz-raw: fixed geometry, history cell gap */
}
.rz-history-cells.fill {
  width: 100%;
}
.rz-history-cells.fill .cell {
  flex: 1 1 0;
  width: auto;
  min-width: 22px; /* rz-raw: fixed geometry, the narrowest history cell */
}
.cell {
  flex: none;
  box-sizing: border-box;
  width: 22px; /* rz-raw: fixed geometry, history cell */
  height: 36px; /* rz-raw: fixed geometry, history cell */
}
.cell:first-child {
  border-radius: var(--rz-radius-sm) 0 0 var(--rz-radius-sm);
}
.cell.empty {
  border: 2px solid var(--rz-color-border-subtle); /* rz-raw: fixed geometry, empty slot outline */
}
</style>
