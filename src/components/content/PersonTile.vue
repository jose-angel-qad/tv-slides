<script setup lang="ts">
import { computed, ref } from 'vue'

// Inventory: "Welcome info bar" (Content). One new user on the Welcome slide: avatar and name only.
//
// Avatar: the user's photo, or two initials on one of the six avatar colors
// (color/avatar/background-1 to 6), picked from the name so a person always gets the same color.
//
// Sizes (fixed geometry, avatar diameter):
//   md 96 px: a card in the Welcome grid. Name in the card title role, one line, ellipsis.
//   lg 320 px: one of 1 to 3 people shown side by side, with the same vertical proportion and
//     ambient background as xl. Slide title role, one line, ellipsis.
//   xl 360 px: the highlighted person. Slide title role, wraps (never cut), and an ambient
//     background: the photo itself, blurred and scaled up behind the card, so the card takes the
//     photo's colors (like YouTube's ambient mode). Without a photo, the ambient is the avatar color.
//     A scrim of the surface color keeps the name on a calm, readable base.
// `current` marks the grid card of the highlighted person (3 px border/highlight ring inside the card).
// `colorIndex` (1 to 6) sets the avatar color when the data assigns one.
// Initials use display roles at a size that reads in the circle (slide title in md, secondary KPI
// value in lg and xl): they are a picture of the name, not a value.
const props = withDefaults(
  defineProps<{ name: string; photo?: string; size?: 'md' | 'lg' | 'xl'; current?: boolean; colorIndex?: number }>(),
  {
    size: 'md',
  },
)
const failed = ref(false)
const hasPhoto = computed(() => !!props.photo && !failed.value)
const initials = computed(() =>
  props.name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join(''),
)
// Stable color per name: a small string hash over the six avatar colors, unless the data sets one.
const colorVar = computed(() => {
  if (props.colorIndex) return `var(--rz-color-avatar-background-${props.colorIndex})`
  let h = 0
  for (const ch of props.name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return `var(--rz-color-avatar-background-${(h % 6) + 1})`
})
</script>

<template>
  <article class="rz-person-tile" :class="[`size-${props.size}`, { current: props.current }]">
    <div v-if="props.size !== 'md'" class="ambient" :class="{ 'from-color': !hasPhoto }" aria-hidden="true">
      <img v-if="hasPhoto" :src="props.photo" alt="" />
      <div v-else class="ambient-color" :style="{ background: colorVar }" />
    </div>
    <img v-if="hasPhoto" class="avatar" :src="props.photo" :alt="props.name" @error="failed = true" />
    <div v-else class="avatar initials" :style="{ background: colorVar }" aria-hidden="true">{{ initials }}</div>
    <h2 class="name">{{ props.name }}</h2>
  </article>
</template>

<style scoped>
.rz-person-tile {
  position: relative;
  isolation: isolate;
  overflow: hidden;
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
  box-shadow: inset 0 0 0 3px var(--rz-color-border-highlight), var(--rz-elevation-card);
}
.avatar {
  position: relative;
  flex: none;
  border-radius: var(--rz-radius-full);
  object-fit: cover;
}
.initials {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--rz-color-avatar-foreground);
}
.name {
  position: relative;
  margin: 0;
  max-width: 100%;
  font: var(--rz-tv-type-card-title);
  letter-spacing: var(--rz-tv-tracking-card-title);
  color: var(--rz-color-text-primary);
  /* Grid and side-by-side cards: one line, ellipsis. */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.size-md {
  /* Leaves room for the name in a grid row of about 225 px. */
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
  width: 320px;
  height: 320px;
  box-shadow: var(--rz-elevation-card);
}
.size-xl .avatar {
  width: 360px;
  height: 360px;
  box-shadow: var(--rz-elevation-card);
}
.size-lg .initials,
.size-xl .initials {
  font: var(--rz-tv-type-kpi-secondary-value);
  letter-spacing: var(--rz-tv-tracking-kpi-value);
}
.size-lg .name,
.size-xl .name {
  font: var(--rz-tv-type-slide-title);
  letter-spacing: var(--rz-tv-tracking-slide-title);
}
/* The highlighted card shows the whole name. */
.size-xl .name {
  white-space: normal;
  overflow-wrap: anywhere;
}

/* Ambient background (lg and xl): the photo blurred far past recognition, so only its colors remain. */
.ambient {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
}
.ambient img,
.ambient-color {
  position: absolute;
  inset: -20%;
  width: 140%;
  height: 140%;
  object-fit: cover;
  filter: blur(80px) saturate(1.4);
  opacity: 0.7;
}
.ambient-color {
  filter: blur(40px);
  opacity: 0.9;
}
/* Scrim: the surface color over the lower half, where the name sits. */
.ambient::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    color-mix(in srgb, var(--rz-color-surface-default) 15%, transparent) 0%,
    color-mix(in srgb, var(--rz-color-surface-default) 55%, transparent) 60%,
    color-mix(in srgb, var(--rz-color-surface-default) 85%, transparent) 100%
  );
}
</style>

<style>
/* Light mode: a softer ambient. Unscoped on purpose: a scoped :global() would drop the rest of the selector. */
[data-theme='light'] .rz-person-tile .ambient img {
  opacity: 0.5;
}
/* Light mode without a photo: a subtle wash of the avatar color that stays colored to the bottom,
   from a stronger tint at the top to a lighter one under the name. */
[data-theme='light'] .rz-person-tile .ambient.from-color .ambient-color {
  opacity: 0.45;
}
[data-theme='light'] .rz-person-tile .ambient.from-color::after {
  background: linear-gradient(
    to bottom,
    color-mix(in srgb, var(--rz-color-surface-default) 0%, transparent) 0%,
    color-mix(in srgb, var(--rz-color-surface-default) 45%, transparent) 100%
  );
}
</style>
