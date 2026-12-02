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
//   xl 360 px: the highlighted person. Slide title role, wraps (never cut).
// Ambient background (lg and xl), one recipe for every card so photo and initials cards weigh the same:
//   1. A tint: the photo's dominant color (read from a 32 x 32 canvas, ignoring the face, skin hues and
//      near-gray, near-white and near-black pixels, then normalized to one saturation and lightness), or the avatar color
//      without a photo or when the photo has no clear color. It is content color, not a UI token.
//   2. The photo itself, blurred far past recognition (the look of YouTube's ambient mode), across
//      the whole card. In Light, a card without a photo gets a blurred mesh of its avatar color in
//      the same place, so it looks like the photo cards.
//   3. A scrim of the surface color, lighter at the top, so the name always sits on a calm base.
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

// Dominant color of the photo: the most common hue among colorful pixels, weighted by saturation.
const dominant = ref<string | null>(null)
function readDominant(e: Event) {
  dominant.value = null
  const img = e.target as HTMLImageElement
  try {
    const size = 32
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    ctx.drawImage(img, 0, 0, size, size)
    const px = ctx.getImageData(0, 0, size, size).data
    const buckets = Array.from({ length: 12 }, () => ({ w: 0, h: 0, s: 0 }))
    for (let i = 0; i < px.length; i += 4) {
      // Skip the face: an ellipse in the middle of the portrait. Clothes and background carry the color.
      const x = ((i / 4) % size) / size - 0.5
      const y = Math.floor(i / 4 / size) / size - 0.45
      if ((x * x) / 0.09 + (y * y) / 0.12 < 1) continue
      const [h, s, l] = rgbToHsl(px[i], px[i + 1], px[i + 2])
      if (s < 0.18 || l < 0.12 || l > 0.9) continue
      // Skip skin hues (about 10 to 45 degrees), which would turn every card peach.
      if (h > 0.028 && h < 0.125) continue
      const b = buckets[Math.floor(h * 12) % 12]
      b.w += s
      b.h += h * s
      b.s += s * s
    }
    const best = buckets.reduce((a, b) => (b.w > a.w ? b : a))
    if (best.w < 8) return // fewer than ~20 colorful pixels: no clear color, keep the avatar color
    const hue = best.h / best.w
    // Normalized so every photo gives a tint as strong as the avatar colors.
    dominant.value = `hsl(${Math.round(hue * 360)} 48% 52%)`
  } catch {
    dominant.value = null
  }
}
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h / 6, s, l]
}
const tint = computed(() => (hasPhoto.value && dominant.value ? dominant.value : colorVar.value))
</script>

<template>
  <article class="rz-person-tile" :class="[`size-${props.size}`, { current: props.current }]">
    <div v-if="props.size !== 'md'" class="ambient" :class="{ 'has-photo': hasPhoto }" aria-hidden="true">
      <div class="ambient-tint" :style="{ '--tint': tint }" />
      <img v-if="hasPhoto" class="ambient-photo" :src="props.photo" alt="" />
      <!-- Without a photo (Light): a blurred mesh of the avatar color stands in for the blurred photo. -->
      <div v-else class="ambient-photo ambient-mesh" :style="{ '--tint': tint }" />
    </div>
    <img
      v-if="hasPhoto"
      class="avatar"
      :src="props.photo"
      :alt="props.name"
      @load="props.size !== 'md' && readDominant($event)"
      @error="failed = true"
    />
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

/* Ambient background (lg and xl). Dark values here; Light values in the unscoped block below. */
.ambient {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
}
.ambient-tint,
.ambient-photo {
  position: absolute;
  inset: -20%;
  width: 140%;
  height: 140%;
}
.ambient-tint {
  background: var(--tint);
  opacity: 0.9;
}
.has-photo .ambient-tint {
  opacity: 0.35;
}
.ambient-photo {
  object-fit: cover;
  filter: blur(80px) saturate(1.4);
  opacity: 0.7;
}
/* The mesh is the Light stand-in for a photo; Dark keeps the flat avatar color it already had. */
.ambient-mesh {
  display: none;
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
/* Light mode ambient. Unscoped on purpose: a scoped :global() would drop the rest of the selector.
   Same structure as Dark, across the whole card: the blurred photo (or a blurred mesh of the avatar
   color), a light tint of the dominant color and a surface scrim. Cards with and without a photo use
   the same layers and opacities, so they look alike. */
[data-theme='light'] .rz-person-tile .ambient-tint {
  opacity: 0.08;
}
[data-theme='light'] .rz-person-tile .has-photo .ambient-tint {
  opacity: 0.2;
}
[data-theme='light'] .rz-person-tile .ambient-photo {
  filter: blur(80px) saturate(1.5);
  opacity: 0.45;
}
[data-theme='light'] .rz-person-tile .ambient-mesh {
  display: block;
  filter: blur(48px) saturate(1.1);
  opacity: 0.55;
  /* Light, mid and dark areas of the avatar color, toned toward gray like a real photo. */
  background:
    radial-gradient(65% 50% at 22% 18%, color-mix(in oklab, var(--tint) 25%, white) 0%, transparent 70%),
    radial-gradient(55% 45% at 82% 34%, color-mix(in oklab, var(--tint) 35%, #a8a8a8) 0%, transparent 70%),
    radial-gradient(75% 55% at 45% 88%, color-mix(in oklab, var(--tint) 30%, #6e6e6e) 0%, transparent 70%),
    color-mix(in oklab, var(--tint) 24%, #c4c4c4);
}
[data-theme='light'] .rz-person-tile .ambient::after {
  background: linear-gradient(
    to bottom,
    color-mix(in srgb, var(--rz-color-surface-default) 15%, transparent) 0%,
    color-mix(in srgb, var(--rz-color-surface-default) 40%, transparent) 60%,
    color-mix(in srgb, var(--rz-color-surface-default) 60%, transparent) 100%
  );
}
</style>
