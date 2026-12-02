<script setup lang="ts">
import { computed } from 'vue'
import MaterialIcon, { type MaterialIconName } from '../icon/MaterialIcon.vue'
import type { Status } from '../status/status'

// Inventory: "News item" (Content). One line log message on the News slide, as a row of the compact log.
// A line log message shows on News only when it has a category: Alert, High five, Good catch or Rally cry.
// Plain messages stay in the line log. The row surface (card, alert wash) belongs to the News slide.
//
// Row (reading order = importance): type | message | time.
// - Type: a fixed column (fixed geometry: 260 px) with an icon tile and the type in body-strong.
//   Tile: radius md, color/status/{status}/subtle background and a 1 px subtle-border ring, filled Material icon in the content color.
//   Icon and word, never color alone (A11Y-10).
//     Alert       warning          negative
//     High five   front_hand       positive
//     Good catch  sports_handball  positive
//     Rally cry   campaign         info (informational, not a performance status)
// - Message: content role (Inter 32/40), keeps the author's line breaks and wraps.
// - Time: right edge, clock-date role (Geist 28) with tabular figures, so the times line up in a
//   column, in text/secondary. The least important part: the order already says which came first.
// Sizes (fixed geometry): md, the compact log, 56 px tile and 32 px icon; lg, 1 to 4 messages,
// 72 px tile and 44 px icon.
export type NewsType = 'alert' | 'high-five' | 'good-catch' | 'rally-cry'
type Tone = Status | 'info'
const TYPE: Record<NewsType, { label: string; icon: MaterialIconName; tone: Tone }> = {
  alert: { label: 'Alert', icon: 'warning_fill', tone: 'negative' },
  'high-five': { label: 'High five', icon: 'front_hand_fill', tone: 'positive' },
  'good-catch': { label: 'Good catch', icon: 'sports_handball_fill', tone: 'positive' },
  'rally-cry': { label: 'Rally cry', icon: 'campaign_fill', tone: 'info' },
}
const props = withDefaults(defineProps<{ type: NewsType; time: string; text: string; size?: 'md' | 'lg' }>(), {
  size: 'md',
})
const t = computed(() => TYPE[props.type])
const toneVars = computed(() => ({
  '--tone': `var(--rz-color-status-${t.value.tone}-content)`,
  '--tone-subtle': `var(--rz-color-status-${t.value.tone}-subtle)`,
  '--tone-border': `var(--rz-color-status-${t.value.tone}-subtle-border)`,
}))
</script>

<template>
  <article class="rz-news-item" :class="`size-${props.size}`" :style="toneVars">
    <p class="type">
      <span class="tile"><MaterialIcon :name="t.icon" :size="props.size === 'lg' ? 44 : 32" /></span>
      <span class="label">{{ t.label }}</span>
    </p>
    <p class="text">{{ props.text }}</p>
    <p class="time">{{ props.time }}</p>
  </article>
</template>

<style scoped>
.rz-news-item {
  --tile: 56px;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr) auto;
  column-gap: var(--rz-spacing-lg);
  align-items: start;
}
.size-lg {
  --tile: 72px;
}
.type {
  margin: 0;
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-sm);
  font: var(--rz-tv-type-body-strong);
  color: var(--tone);
  white-space: nowrap;
}
.tile {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--tile);
  height: var(--tile);
  border-radius: var(--rz-radius-md);
  background: var(--tone-subtle);
  /* The tile keeps its shape on the alert row's wash, which uses the same tint. */
  box-shadow: inset 0 0 0 1px var(--tone-border);
}
/* Message and time start on the tile's middle line, so a one-line row reads as one line. */
.text,
.time {
  margin: 0;
  padding-top: calc((var(--tile) - var(--rz-tv-line-height-sm)) / 2);
}
.text {
  font: var(--rz-tv-type-content);
  color: var(--rz-color-text-primary);
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.time {
  display: flex;
  align-items: center;
  min-height: var(--rz-tv-line-height-sm);
  font: var(--rz-tv-type-clock-date);
  font-variant-numeric: var(--rz-tv-figures-table);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
</style>
