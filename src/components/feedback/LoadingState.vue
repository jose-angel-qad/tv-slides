<script setup lang="ts">
import MaterialIcon from '../icon/MaterialIcon.vue'

// Inventory: "Loading spinner" (Feedback). A spinner and one sentence, centered in its container.
// Used by Highlight, Company update and Welcome. The spinner stops when the device asks for
// reduced motion (A11Y-14); it is the one looping element allowed (open question on A11Y-13).
const props = withDefaults(defineProps<{ title?: string }>(), { title: 'Loading' })
</script>

<template>
  <div class="rz-loading-state" role="status">
    <MaterialIcon class="spinner" name="progress_activity" :size="64" />
    <p class="title">{{ props.title }}</p>
  </div>
</template>

<style scoped>
.rz-loading-state {
  flex: 1;
  align-self: stretch;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--rz-spacing-sm);
}
.spinner {
  color: var(--rz-color-text-secondary);
  animation: rz-spin 1s linear infinite;
}
.title {
  margin: 0;
  font: var(--rz-tv-type-card-title);
  color: var(--rz-color-text-primary);
}
@keyframes rz-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
  }
}
</style>
