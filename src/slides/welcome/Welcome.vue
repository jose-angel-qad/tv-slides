<script setup lang="ts">
import { computed, ref } from 'vue'
import PersonTile from '../../components/content/PersonTile.vue'
import EmptyState from '../../components/feedback/EmptyState.vue'
import LoadingState from '../../components/feedback/LoadingState.vue'
import { useElementSize } from '../../utils/useElementSize'
import type { WelcomeData } from './types'

// Design plan (round 2, from the product owner's definition of December 1)
//
// Welcome shows the users created this week in a location, site or organization (created from
// Users in Redzone). Header: "Welcome to <location> this week!", with Welcome in bold as the slide
// type.
//
// Question: who joined us this week?
// Answer (hero): the new people, avatar and name only.
// Slide type: content container. No positive or negative state.
//
// Layout by count:
// - Every layout sits in a spotlight container (surface gradient, border, radius lg) with a top bar:
//   "New this week!" at the left (card title role, text/primary) and the company logo, Light or Dark
//   variant, at the right. The logo fits the label's line, so the top bar keeps its height with or
//   without a logo.
// - 1 to 3 users: the container wraps large cards side by side, centered, none highlighted. Each card
//   has an ambient background from the photo and a 4:5 portrait (initials stay square).
// - 4 or more: a 3 x 3 grid on the left and, on the right, the container with the highlighted user's
//   large card, flush at the sides and the bottom. The highlight moves to the next user each time
//   the slide comes back in the rotation. That user's grid card takes a soft wash of the same photo
//   tint as the large card: no ring, and the other cards keep full opacity.
// - More than 9: the grid shows the next row cut at the bottom, like a list that scrolls. As the
//   highlight moves past the third row, the grid scrolls so the highlighted user is always visible.
//   Over the rotations every user is highlighted once.
//
// Photos are rounded squares (a circle reads as a video call); the large card always shows a 4:5
// portrait cropped from the photo, or the square avatar when there is no photo (Person tile).
// Background color always comes from the photo, or from the avatar color without one.
// Text: every user shows the job title below the name, unless it is not filled in Admin. Grid and
// side-by-side cards cut name and title to one line; the large card shows both in full.
//
// Not shown: start date and introduction, page counters.
const props = defineProps<{ data: WelcomeData }>()
const d = computed(() => props.data)
const count = computed(() => d.value.users.length)
const featured = computed(() => count.value >= 4)

// Grid geometry. Fixed: 3 columns, 3 full rows. With more than 9 users the rows shrink so that
// just enough of the next row shows under them to tell there is more (PEEK, fixed geometry).
const COLS = 3
const ROWS = 3
const PEEK = 48 // px of the next row
const GAP = 24 // spacing md
const viewport = ref<HTMLElement | null>(null)
const { height } = useElementSize(viewport)
const overflow = computed(() => count.value > COLS * ROWS)
const rowH = computed(() => {
  const h = height.value
  return overflow.value ? (h - ROWS * GAP - PEEK) / ROWS : (h - (ROWS - 1) * GAP) / ROWS
})
const totalRows = computed(() => Math.ceil(count.value / COLS))
const current = computed(() => (count.value ? (d.value.currentIndex ?? 0) % count.value : 0))
// Keep the highlighted row inside the three full rows.
const scrollRows = computed(() => {
  if (!overflow.value) return 0
  const row = Math.floor(current.value / COLS)
  return Math.min(Math.max(0, row - (ROWS - 1)), totalRows.value - ROWS)
})
const offset = computed(() => scrollRows.value * (rowH.value + GAP))
const hasMoreBelow = computed(() => overflow.value && scrollRows.value + ROWS < totalRows.value)
const highlighted = computed(() => d.value.users[current.value])
</script>

<template>
  <div class="rz-welcome">
    <section v-if="d.loading" class="frame"><LoadingState title="Loading new team members" /></section>
    <section v-else-if="!count" class="frame">
      <EmptyState icon="person" title="No new team members this week" :detail="`People added to ${d.location} appear here.`" />
    </section>

    <!-- 1 to 3: side by side, centered, no highlight, inside the container. -->
    <section v-else-if="!featured" class="spotlight wrap">
      <header class="topbar">
        <p class="label">New this week!</p>
        <template v-if="d.companyLogo">
          <img class="logo logo-light" :src="d.companyLogo.light" :alt="d.companyLogo.name" />
          <img class="logo logo-dark" :src="d.companyLogo.dark ?? d.companyLogo.light" :alt="d.companyLogo.name" />
        </template>
      </header>
      <div class="row">
        <PersonTile
          v-for="u in d.users"
          :key="u.id"
          class="row-tile"
          :name="u.name"
          :photo="u.photo"
          :color-index="u.avatarColor"
          :title="u.jobTitle"
          size="lg"
        />
      </div>
    </section>

    <!-- 4 or more: grid and the highlighted user. -->
    <div v-else class="split">
      <div ref="viewport" class="viewport" :class="{ 'more-below': hasMoreBelow }">
        <div
          class="grid"
          :style="{ gridAutoRows: `${rowH}px`, transform: `translateY(${-offset}px)` }"
        >
          <PersonTile
            v-for="(u, i) in d.users"
            :key="u.id"
            :name="u.name"
            :photo="u.photo"
            :color-index="u.avatarColor"
            :title="u.jobTitle"
                size="md"
            :current="i === current"
          />
        </div>
      </div>
      <section v-if="highlighted" class="spotlight">
        <header class="topbar">
          <p class="label">New this week!</p>
          <template v-if="d.companyLogo">
            <img class="logo logo-light" :src="d.companyLogo.light" :alt="d.companyLogo.name" />
            <img class="logo logo-dark" :src="d.companyLogo.dark ?? d.companyLogo.light" :alt="d.companyLogo.name" />
          </template>
        </header>
        <PersonTile
          :key="highlighted.id"
          class="featured"
          :name="highlighted.name"
          :photo="highlighted.photo"
          :color-index="highlighted.avatarColor"
          :title="highlighted.jobTitle"
            size="xl"
        />
      </section>
    </div>
  </div>
</template>

<style scoped>
.rz-welcome {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-xl);
  display: flex;
  min-height: 0;
}
.frame {
  flex: 1;
  display: flex;
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
/* 1 to 3: the container hugs the cards and sits centered. */
.spotlight.wrap {
  margin: 0 auto;
}
.row {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: var(--rz-spacing-md);
  padding: 0 var(--rz-spacing-md) var(--rz-spacing-md);
}
.row-tile {
  /* Fixed geometry: 1 to 3 cards keep one width, so one person does not fill the whole TV. They
     take the container's height. */
  width: 560px;
}
.split {
  flex: 1;
  min-width: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 640px;
  /* A wider gap than inside the grid, so the highlighted card reads as its own element. */
  gap: var(--rz-spacing-xl);
}
.viewport {
  min-height: 0;
  overflow: hidden;
}
.viewport.more-below {
  /* A soft fade, a little stronger than News: the cut row dims, so it reads as more to come. */
  mask-image: linear-gradient(to bottom, #000 calc(100% - 88px), rgb(0 0 0 / 0.3));
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--rz-spacing-md);
}
.spotlight {
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
/* Top bar: padding only here. The card below fills the container at the sides and the bottom. */
.topbar {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--rz-spacing-sm) var(--rz-spacing-md);
}
.label {
  margin: 0;
  font: var(--rz-tv-type-card-title);
  letter-spacing: var(--rz-tv-tracking-card-title);
  color: var(--rz-color-text-primary);
}
.logo {
  display: block;
  /* Fixed geometry: 40 px tall, the label's line height, so the logo fits the top bar without
     changing its height. At most 240 px wide. */
  height: 40px;
  max-width: 240px;
  object-fit: contain;
}
.logo-light {
  display: none;
}
.featured {
  flex: 1;
  min-height: 0;
  border-radius: var(--rz-radius-lg) var(--rz-radius-lg) 0 0;
}
</style>

<style>
/* Light uses the Light variant of the logo. Unscoped: the theme attribute sits outside the slide. */
[data-theme='light'] .rz-welcome .logo-light {
  display: block;
}
[data-theme='light'] .rz-welcome .logo-dark {
  display: none;
}
</style>
