<script setup lang="ts">
import { computed, useId } from 'vue'
import carSvg from '../../assets/race/race-car-f1-top.svg?raw'
import { STATUS_CONTENT_COLOR, type Status } from '../status/status'

// Inventory: "Race car" (Data viz). A top-view car facing right, a position marker on the Race track.
// Artwork: src/assets/race/race-car-f1-top.svg, inlined as raw text so the parts drawn with
// fill="currentColor" (body and wings) take this element's CSS color. Everything else (tires,
// helmet, sheen) keeps the colors of the file, which are not tokens.
// actual: the car's status color. ahead (positive) and behind (negative) use status/{status}/content;
//   on pace (neutral) uses color/data/neutral, the charts' neutral blue.
// ghost: the schedule's car. text/secondary on the colored parts, and the rest muted by a grayscale
//   filter at reduced opacity (70%). It has no status.
// `size` is the car's length in px; the height follows the artwork (386 x 206).
const props = withDefaults(
  defineProps<{ variant?: 'actual' | 'ghost'; status?: Status; size?: number }>(),
  { variant: 'actual', status: 'neutral', size: 140 },
)

const ASPECT = 206 / 386
const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
// Gradient and clip ids are unique per instance, so two cars on a page never share defs.
const svg = computed(() =>
  carSvg
    .replace(/id="rc-/g, `id="rc-${uid}-`)
    .replace(/url\(#rc-/g, `url(#rc-${uid}-`)
    .replace(/href="#rc-/g, `href="#rc-${uid}-`)
    .replace(/<!--[\s\S]*?-->/g, ''),
)
const color = computed(() => {
  if (props.variant === 'ghost') return 'var(--rz-color-text-secondary)'
  return props.status === 'neutral' ? 'var(--rz-color-data-neutral)' : STATUS_CONTENT_COLOR[props.status]
})
</script>

<template>
  <span
    class="rz-race-car"
    :class="props.variant"
    :style="{ width: `${props.size}px`, height: `${props.size * ASPECT}px`, color }"
    aria-hidden="true"
    v-html="svg"
  />
</template>

<style scoped>
.rz-race-car {
  display: block;
  flex: none;
}
.rz-race-car :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}
.actual {
  /* Fixed geometry: 6 px drop, 8 px blur, elevation/card/large color. */
  filter: drop-shadow(0 6px 8px var(--rz-elevation-card-large));
}
/* Light: a smaller, softer shadow (4 px drop, 6 px blur). */
:global([data-theme='light']) .actual {
  filter: drop-shadow(0 4px 6px var(--rz-elevation-card-large));
}
.ghost {
  filter: grayscale(1);
  opacity: 0.7;
}
</style>
