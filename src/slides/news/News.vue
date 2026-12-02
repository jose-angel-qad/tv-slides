<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useElementSize } from '../../utils/useElementSize'
import NewsItem from '../../components/content/NewsItem.vue'
import { newsToneVars } from '../../components/content/newsType'
import EmptyState from '../../components/feedback/EmptyState.vue'
import LoadingState from '../../components/feedback/LoadingState.vue'
import { formatNewsTime } from '../../utils/format'
import type { NewsData } from './types'

// Design plan (round 4: compact log, from the product owner's review of round 3)
//
// Question: what happened today on this location that I should know?
// Source: the location's line log. A message shows here only when it was sent with a category
// (Alert, High five, Good catch, Rally cry). Plain text messages stay out.
// Answer: today's categorized messages, newest first, as rows of one log card (8 to 10 one-line
// messages at a glance; round 3 cards showed 3.5).
//
// Row, in order of importance: type (icon and word, aligned column), message, time (right edge, subtle).
// Time: "2:40 PM" today, "Yesterday, 10:56 PM" within the last 24 hours. No date on today's items:
// the header clock already shows it.
// More than fits: the last row is cut and fades out. Halfway through the slide's time the list scrolls
// once, so the first cut row sits at the top. One scroll at most, no pages, no ticker (A11Y-15).
//
// Look (December 2 review): rows of one log card split by hairlines (5 or more messages), a tinted
// icon tile per type (alerts look like the rest: same hierarchy), time in Geist with tabular figures,
// and a short staggered entrance. 1 to 4 messages: one card each, taller, sharing the slide height.
// New: a message shown for the first time gets a soft gradient and a border in its type's tone, and
// its time reads "New, 6:45 PM" in the time's own style. It is the only emphasis on the slide.
//
// Not shown: author (not in the definition), ticker in the footer (BRAND-01: footer is brand only).
const props = defineProps<{ data: NewsData }>()
const d = computed(() => props.data)

const viewport = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)
const { height: viewH } = useElementSize(viewport)
const { height: listH } = useElementSize(list)
const offset = ref(0)

// The one scroll: the first row that does not fit moves to the top. When the rest is shorter than the
// page, it stops at the first row that lets the last one fit, so the top is never a cut row.
// The log card has an inner padding, so the list's room is the viewport minus that padding.
const pad = ref(0)
const roomH = computed(() => viewH.value - pad.value)
function measure() {
  const el = list.value
  if (viewport.value) {
    const cs = getComputedStyle(viewport.value)
    pad.value = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
  }
  if (!d.value.scrolled || !el || listH.value <= roomH.value) return (offset.value = 0)
  const tops = Array.from(el.children as HTMLCollectionOf<HTMLElement>).map((c) => ({
    top: c.offsetTop,
    bottom: c.offsetTop + c.offsetHeight,
  }))
  const cut = tops.find((r) => r.bottom > roomH.value)?.top ?? 0
  const fitsEnd = tops.find((r) => r.top >= listH.value - roomH.value)?.top ?? cut
  offset.value = Math.min(cut, fitsEnd)
}
watch([viewH, listH, () => d.value.scrolled, () => d.value.items], () => nextTick(measure), { immediate: true })

const moreBelow = computed(() => listH.value - offset.value > roomH.value + 1)
const now = computed(() => d.value.now ?? new Date())
// 1 to 4 messages: the same rows, taller and with a larger tile, sharing the slide height.
const few = computed(() => d.value.items.length <= 4)
</script>

<template>
  <div class="rz-news">
    <section v-if="d.loading" class="frame"><LoadingState title="Loading news" /></section>
    <section v-else-if="!d.items.length" class="frame">
      <EmptyState
        icon="campaign"
        title="No news today"
        detail="Alerts, high fives, good catches and rally cries from the line log appear here."
      />
    </section>
    <div v-else ref="viewport" class="viewport" :class="few ? 'cards' : 'log'">
      <div ref="list" class="list" :class="{ 'more-below': moreBelow }" :style="{ transform: `translateY(${-offset}px)` }">
        <div
          v-for="(i, n) in d.items"
          :key="i.id"
          class="row"
          :class="{ new: i.isNew }"
          :style="{ '--i': n, ...newsToneVars(i.type) }"
        >
          <NewsItem
            :type="i.type"
            :time="formatNewsTime(i.at, now)"
            :text="i.text"
            :is-new="i.isNew"
            :size="few ? 'lg' : 'md'"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rz-news {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-xl);
  display: flex;
  flex-direction: column;
}
.viewport {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
/* The cut row dims at the bottom, so it reads as more to come. Subtle: it only dims to 45%, so the
   row stays readable and does not look like it disappears. */
.viewport:has(.more-below) {
  mask-image: linear-gradient(to bottom, #000 calc(100% - 72px), rgb(0 0 0 / 0.45));
}
.list {
  position: relative;
  display: flex;
  flex-direction: column;
  /* The one scroll: a large move on screen, so a strong ease-in-out. */
  transition: transform 900ms cubic-bezier(0.77, 0, 0.175, 1);
}
.row {
  border: 1px solid transparent;
  animation: row-in 320ms cubic-bezier(0.23, 1, 0.32, 1) both;
  animation-delay: calc(var(--i) * 50ms);
}

/* Log (5 or more): rows of one card, split by straight hairlines. A small inset keeps a new row's
   highlight inside the card. */
.log {
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
  padding: var(--rz-spacing-xs);
}
.log .row {
  padding: var(--rz-spacing-sm) var(--rz-spacing-md);
  /* Plain rows are not cards: square corners, so the hairlines are straight lines. */
  border-radius: 0;
}
/* A new message is a highlighted card inside the log, so it keeps rounded corners (md: the log's
   lg radius minus its xs padding, so the corners nest). */
.log .row.new {
  border-radius: var(--rz-radius-md);
}
.log .row + .row {
  border-top-color: var(--rz-color-border-subtle);
}
.log .row.new + .row {
  border-top-color: transparent;
}
/* Two new rows in a row keep their own outline. */
.log .row.new + .row.new {
  margin-top: var(--rz-spacing-3xs);
  border-top-color: var(--tone-border);
}

/* Cards (1 to 4): one card per message, sharing the height, up to 240 px each. */
.cards .list {
  height: 100%;
  gap: var(--rz-spacing-md);
}
.cards .row {
  flex: 1 0 auto;
  max-height: 240px;
  display: flex;
  align-items: center;
  padding: var(--rz-spacing-lg) var(--rz-spacing-lg);
  border-color: var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
.cards .row > * {
  flex: 1;
}

/* New: first time on the slide. A soft gradient of the type's tint that fades to the right, and a
   border in its tone (the ambient idea from Welcome). */
.row.new,
.log .row.new {
  border-color: var(--tone-border);
  background:
    linear-gradient(90deg, var(--tone-subtle) 0%, transparent 60%),
    var(--rz-gradient-surface-default);
}

/* Entrance each time the slide comes back: rows rise 8 px and fade in, 50 ms apart. */
@keyframes row-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .list {
    transition: none;
  }
  .row {
    animation-name: row-fade;
  }
  @keyframes row-fade {
    from {
      opacity: 0;
    }
  }
}
.frame {
  flex: 1;
  display: flex;
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
</style>
