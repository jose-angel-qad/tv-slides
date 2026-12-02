<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useElementSize } from '../../utils/useElementSize'
import NewsItem from '../../components/content/NewsItem.vue'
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
function measure() {
  const el = list.value
  if (!d.value.scrolled || !el || listH.value <= viewH.value) return (offset.value = 0)
  const tops = Array.from(el.children as HTMLCollectionOf<HTMLElement>).map((c) => ({
    top: c.offsetTop,
    bottom: c.offsetTop + c.offsetHeight,
  }))
  const cut = tops.find((r) => r.bottom > viewH.value)?.top ?? 0
  const fitsEnd = tops.find((r) => r.top >= listH.value - viewH.value)?.top ?? cut
  offset.value = Math.min(cut, fitsEnd)
}
watch([viewH, listH, () => d.value.scrolled, () => d.value.items], () => nextTick(measure), { immediate: true })

const moreBelow = computed(() => listH.value - offset.value > viewH.value + 1)
const now = computed(() => d.value.now ?? new Date())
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
    <section v-else class="frame log">
      <div ref="viewport" class="viewport" :class="{ 'more-below': moreBelow }">
        <div ref="list" class="list" :style="{ transform: `translateY(${-offset}px)` }">
          <div v-for="i in d.items" :key="i.id" class="row">
            <NewsItem :type="i.type" :time="formatNewsTime(i.at, now)" :text="i.text" />
          </div>
        </div>
      </div>
    </section>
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
.log {
  min-height: 0;
  overflow: hidden;
  padding: 0 var(--rz-spacing-xl);
}
.viewport {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
/* The cut row fades out at the bottom, so it reads as more to come, not as a broken row (as in Welcome). */
.viewport.more-below {
  mask-image: linear-gradient(to bottom, #000 calc(100% - 120px), transparent);
}
.list {
  display: flex;
  flex-direction: column;
  transition: transform 1.2s cubic-bezier(0.65, 0, 0.35, 1);
}
@media (prefers-reduced-motion: reduce) {
  .list {
    transition: none;
  }
}
/* Rows of one card, split by a hairline: no per-message padding, border or shadow. */
.row {
  padding: var(--rz-spacing-md) 0;
}
.row + .row {
  border-top: 1px solid var(--rz-color-border-subtle);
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
