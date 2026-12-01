<script setup lang="ts">
import { computed, ref } from 'vue'

// Inventory: "Welcome info bar" (Content), replaces the Person card. One new user on the Welcome
// slide: avatar and name only. Without a photo, the avatar shows the person's initials.
//
// Sizes (fixed geometry, avatar diameter):
//   md 96 px: a card in the Welcome grid. Name in the card title role, up to two lines.
//   lg 240 px: one of 1 to 3 people shown side by side. Name in the slide title role.
//   xl 360 px: the highlighted person on the right of the grid. Name in the slide title role.
// `current` marks the grid card of the highlighted person (3 px text/primary ring, inside the card).
// Initials use display roles at a size that reads in the circle (slide title in md, secondary KPI
// value in lg and xl): they are a picture of the name, not a value.
const props = withDefaults(defineProps<{ name: string; photo?: string; size?: 'md' | 'lg' | 'xl'; current?: boolean }>(), {
  size: 'md',
})
const failed = ref(false)
const initials = computed(() =>
  props.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join(''),
)
</script>

<template>
  <article class="rz-person-tile" :class="[`size-${props.size}`, { current: props.current }]">
    <img v-if="props.photo && !failed" class="avatar" :src="props.photo" :alt="props.name" @error="failed = true" />
    <div v-else class="avatar initials" aria-hidden="true">{{ initials }}</div>
    <h2 class="name">{{ props.name }}</h2>
  </article>
</template>

<style scoped>
.rz-person-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--rz-spacing-md);
  min-width: 0;
  min-height: 0;
  padding: var(--rz-spacing-lg);
  text-align: center;
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
.rz-person-tile.current {
  box-shadow: inset 0 0 0 3px var(--rz-color-text-primary), var(--rz-elevation-card);
}
.avatar {
  flex: none;
  border-radius: var(--rz-radius-full);
  object-fit: cover;
}
.initials {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--rz-color-surface-raised);
  color: var(--rz-color-text-secondary);
}
.size-md {
  /* Leaves room for a two-line name in a grid row of about 225 px. */
  gap: var(--rz-spacing-xs);
  padding: var(--rz-spacing-sm) var(--rz-spacing-md);
}
.size-md .avatar {
  width: 96px;
  height: 96px;
}
.size-md .initials {
  font: var(--rz-tv-type-slide-title);
}
.size-lg .avatar {
  width: 240px;
  height: 240px;
}
.size-xl .avatar {
  width: 360px;
  height: 360px;
}
.size-lg .initials,
.size-xl .initials {
  font: var(--rz-tv-type-kpi-secondary-value);
  letter-spacing: var(--rz-tv-tracking-kpi-value);
}
.name {
  margin: 0;
  font: var(--rz-tv-type-card-title);
  letter-spacing: var(--rz-tv-tracking-card-title);
  color: var(--rz-color-text-primary);
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}
.size-lg .name,
.size-xl .name {
  font: var(--rz-tv-type-slide-title);
  letter-spacing: var(--rz-tv-tracking-slide-title);
}
</style>
