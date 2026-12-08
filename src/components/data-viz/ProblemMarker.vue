<script setup lang="ts">
// Inventory: "Problem marker" (Data viz). The symbol before a problem: a filled circle (unplanned) or an asterisk
// (planned), colored by the problem type, as in the platform's Problems list. Decorative (aria-hidden): the row and the
// legend say the type and the planned flag in words, so color and shape are never the only signal.
// Fixed geometry: 24 px box (a circle of 20 px, an asterisk of three 3 px strokes), the same size in the rows and in the
// legend so the two read as one key.
withDefaults(defineProps<{ shape?: 'circle' | 'asterisk'; color?: string }>(), { shape: 'circle', color: 'var(--rz-color-text-secondary)' })
</script>

<template>
  <svg class="rz-problem-marker" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" :style="{ color }">
    <circle v-if="shape === 'circle'" cx="12" cy="12" r="10" fill="currentColor" />
    <g v-else stroke="currentColor" stroke-width="3" stroke-linecap="round">
      <line x1="12" y1="2.5" x2="12" y2="21.5" />
      <line x1="3.8" y1="7.25" x2="20.2" y2="16.75" />
      <line x1="3.8" y1="16.75" x2="20.2" y2="7.25" />
    </g>
  </svg>
</template>

<style scoped>
.rz-problem-marker {
  flex: none;
  display: block;
}
</style>
