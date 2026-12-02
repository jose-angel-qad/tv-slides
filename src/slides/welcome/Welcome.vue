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
// - 1 to 3 users: large cards side by side, centered, none highlighted. They keep the vertical
//   proportion and the ambient background of the highlighted card.
// - 4 or more: a 3 x 3 grid on the left and, on the right, a large gradient card with the
//   highlighted user. The highlight moves to the next user each time the slide comes back in the
//   rotation, and the grid card of that user carries a ring.
// - More than 9: the grid shows the next row cut at the bottom, like a list that scrolls. As the
//   highlight moves past the third row, the grid scrolls so the highlighted user is always visible.
//   Over the rotations every user is highlighted once.
//
// Names: one line with an ellipsis in the grid and the side-by-side cards; the highlighted card
// shows the whole name over an ambient background taken from the photo.
//
// Not shown: role, start date and introduction (only avatar and name), page counters.
const props = defineProps<{ data: WelcomeData }>()
const d = computed(() => props.data)
const count = computed(() => d.value.users.length)
const featured = computed(() => count.value >= 4)

// Grid geometry. Fixed: 3 columns, 3 full rows. With more than 9 users the rows shrink so that
// about a third of the next row shows under them (PEEK).
const COLS = 3
const ROWS = 3
const PEEK = 0.35
const GAP = 24 // spacing md
const viewport = ref<HTMLElement | null>(null)
const { height } = useElementSize(viewport)
const overflow = computed(() => count.value > COLS * ROWS)
const rowH = computed(() => {
  const h = height.value
  return overflow.value ? (h - ROWS * GAP) / (ROWS + PEEK) : (h - (ROWS - 1) * GAP) / ROWS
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

    <!-- 1 to 3: side by side, centered, no highlight. -->
    <div v-else-if="!featured" class="row">
      <PersonTile v-for="u in d.users" :key="u.id" class="row-tile" :name="u.name" :photo="u.photo" :color-index="u.avatarColor" size="lg" />
    </div>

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
            size="md"
            :current="i === current"
          />
        </div>
      </div>
      <PersonTile v-if="highlighted" class="featured" :name="highlighted.name" :photo="highlighted.photo" :color-index="highlighted.avatarColor" size="xl" />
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
.row {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--rz-spacing-md);
}
.row-tile {
  /* Fixed geometry: 1 to 3 cards keep one size and the vertical proportion of the highlighted card
     (640 x 828), so one person does not fill the whole TV. */
  width: 560px;
  aspect-ratio: 640 / 828;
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
  /* The cut row at the bottom fades out, so it reads as more to come, not as a broken card. */
}
.viewport.more-below {
  mask-image: linear-gradient(to bottom, #000 calc(100% - 96px), transparent);
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--rz-spacing-md);
}
.featured {
  min-height: 0;
}
</style>
