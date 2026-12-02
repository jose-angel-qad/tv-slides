<script setup lang="ts">
import { computed } from 'vue'
import MaterialIcon, { type MaterialIconName } from '../icon/MaterialIcon.vue'
import { STATUS_CONTENT_COLOR, STATUS_SUBTLE_BORDER_COLOR, STATUS_SUBTLE_COLOR, type Status } from '../status/status'

// Inventory: "News item" (Content). One line log message on the News slide.
// A line log message shows on News only when it has a category: Alert, High five, Good catch or Rally cry.
// Plain messages stay in the line log.
//
// Layout: a meta line (type badge, then date and time in body, text/secondary) and the message in the
// content role, which keeps the author's line breaks and wraps (never cut inside the item).
// Type badge: the Run status badge pill (subtle background, subtle border, filled 32 px icon and the
// type in body-strong), so the type is an icon and a word, never color alone (A11Y-10).
//   Alert       warning      negative   asks for attention, like the current red triangle
//   High five   front_hand   positive   recognition
//   Good catch  sports_handball positive a hazard caught in time
//   Rally cry   campaign     neutral    a call to the team (no blue status token; neutral keeps it calm)
export type NewsType = 'alert' | 'high-five' | 'good-catch' | 'rally-cry'
const TYPE: Record<NewsType, { label: string; icon: MaterialIconName; status: Status }> = {
  alert: { label: 'Alert', icon: 'warning_fill', status: 'negative' },
  'high-five': { label: 'High five', icon: 'front_hand_fill', status: 'positive' },
  'good-catch': { label: 'Good catch', icon: 'sports_handball_fill', status: 'positive' },
  'rally-cry': { label: 'Rally cry', icon: 'campaign_fill', status: 'neutral' },
}
const props = defineProps<{ type: NewsType; date: string; time: string; text: string }>()
const t = computed(() => TYPE[props.type])
</script>

<template>
  <article class="rz-news-item">
    <p class="meta">
      <span
        class="badge"
        :style="{
          color: STATUS_CONTENT_COLOR[t.status],
          background: STATUS_SUBTLE_COLOR[t.status],
          borderColor: STATUS_SUBTLE_BORDER_COLOR[t.status],
        }"
      >
        <MaterialIcon :name="t.icon" :size="32" />
        <span>{{ t.label }}</span>
      </span>
      <span class="when">{{ props.date }}, {{ props.time }}</span>
    </p>
    <p class="text">{{ props.text }}</p>
  </article>
</template>

<style scoped>
.rz-news-item {
  display: flex;
  flex-direction: column;
  gap: var(--rz-spacing-xs);
  min-width: 0;
}
.meta {
  margin: 0;
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-sm);
}
/* Same pill as the Run status badge. Fixed geometry: 32 px icon, 52 px tall pill. */
.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--rz-spacing-2xs);
  padding: var(--rz-spacing-2xs) var(--rz-spacing-sm) var(--rz-spacing-2xs) var(--rz-spacing-xs);
  border: 1px solid;
  border-radius: var(--rz-radius-full);
  font: var(--rz-tv-type-body-strong);
  white-space: nowrap;
}
.when {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
.text {
  margin: 0;
  font: var(--rz-tv-type-content);
  color: var(--rz-color-text-primary);
  white-space: pre-line;
  overflow-wrap: anywhere;
}
</style>
