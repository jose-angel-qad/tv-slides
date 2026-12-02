<script setup lang="ts">
import { computed } from 'vue'
import MaterialIcon, { type MaterialIconName } from '../icon/MaterialIcon.vue'

// Inventory: "News item" (Content). One line log message on the News slide, as a row of the compact log.
// A line log message shows on News only when it has a category: Alert, High five, Good catch or Rally cry.
// Plain messages stay in the line log.
//
// Row (reading order = importance): type | message | time.
// - Type: a fixed column (240 px, fixed geometry) with a filled 32 px Material icon and the type in
//   body-strong, both in the type's content color. Icon and word, never color alone (A11Y-10). No pill:
//   rows stay compact and the column keeps the types aligned for scanning.
//     Alert       warning          status/negative
//     High five   front_hand       status/positive
//     Good catch  sports_handball  status/positive
//     Rally cry   campaign         status/info (informational, not a performance status)
// - Message: content role (Inter 32/40), keeps the author's line breaks and wraps.
// - Time: right edge, body in text/secondary. It is the least important part: the order already says
//   which came first. "2:40 PM" today, "Yesterday, 10:56 PM" within the last 24 hours.
export type NewsType = 'alert' | 'high-five' | 'good-catch' | 'rally-cry'
const TYPE: Record<NewsType, { label: string; icon: MaterialIconName; color: string }> = {
  alert: { label: 'Alert', icon: 'warning_fill', color: 'var(--rz-color-status-negative-content)' },
  'high-five': { label: 'High five', icon: 'front_hand_fill', color: 'var(--rz-color-status-positive-content)' },
  'good-catch': { label: 'Good catch', icon: 'sports_handball_fill', color: 'var(--rz-color-status-positive-content)' },
  'rally-cry': { label: 'Rally cry', icon: 'campaign_fill', color: 'var(--rz-color-status-info-content)' },
}
const props = defineProps<{ type: NewsType; time: string; text: string }>()
const t = computed(() => TYPE[props.type])
</script>

<template>
  <article class="rz-news-item">
    <p class="type" :style="{ color: t.color }">
      <MaterialIcon :name="t.icon" :size="32" />
      <span>{{ t.label }}</span>
    </p>
    <p class="text">{{ props.text }}</p>
    <p class="time">{{ props.time }}</p>
  </article>
</template>

<style scoped>
.rz-news-item {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr) auto;
  column-gap: var(--rz-spacing-lg);
  align-items: start;
}
.type {
  margin: 0;
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-2xs);
  /* One message line tall, so the icon sits on the first line of the text. */
  min-height: var(--rz-tv-line-height-sm);
  font: var(--rz-tv-type-body-strong);
  white-space: nowrap;
}
.text {
  margin: 0;
  font: var(--rz-tv-type-content);
  color: var(--rz-color-text-primary);
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.time {
  margin: 0;
  display: flex;
  align-items: center;
  min-height: var(--rz-tv-line-height-sm);
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
</style>
