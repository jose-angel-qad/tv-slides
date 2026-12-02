<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useElementSize } from '../../utils/useElementSize'
import NewsItem from '../../components/content/NewsItem.vue'
import EmptyState from '../../components/feedback/EmptyState.vue'
import LoadingState from '../../components/feedback/LoadingState.vue'
import { LOCALE, formatTime } from '../../utils/format'
import type { NewsData } from './types'

// Design plan (round 3, from the product definition)
//
// Question: what happened today on this location that I should know?
// Source: the location's line log. A message shows here only when it was sent with a category
// (Alert, High five, Good catch, Rally cry). Plain text messages stay out.
// Answer: today's categorized messages, newest first, one row card per message.
//
// Must show, mapped:
// - Type: badge with icon and word (News item), so it reads without knowing the icons.
// - Date and time: next to the badge, secondary.
// - Message: content role, the author's line breaks kept, wraps.
// - More than fits: the last visible card is cut at the bottom and fades out (more to come). Halfway
//   through the slide's time the list scrolls once, so the first cut card sits at the top. One scroll
//   at most, no pages, no ticker (A11Y-15).
//
// Not shown: author (not in the definition), ticker in the footer (BRAND-01: footer is brand only).
const props = defineProps<{ data: NewsData }>()
const d = computed(() => props.data)

const viewport = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)
const { height: viewH } = useElementSize(viewport)
const { height: listH } = useElementSize(list)
const offset = ref(0)

// The one scroll: the first card that does not fit moves to the top, capped so the list never
// leaves empty space below its last card.
function measure() {
  const el = list.value
  if (!d.value.scrolled || !el || listH.value <= viewH.value) return (offset.value = 0)
  const cut = Array.from(el.children as HTMLCollectionOf<HTMLElement>).find(
    (c) => c.offsetTop + c.offsetHeight > viewH.value,
  )
  offset.value = Math.min(cut?.offsetTop ?? 0, listH.value - viewH.value)
}
watch([viewH, listH, () => d.value.scrolled, () => d.value.items], () => nextTick(measure), { immediate: true })

const moreBelow = computed(() => listH.value - offset.value > viewH.value + 1)
const dateFmt = new Intl.DateTimeFormat(LOCALE, { month: 'short', day: 'numeric' })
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
    <div v-else ref="viewport" class="viewport" :class="{ 'more-below': moreBelow }">
      <div ref="list" class="list" :style="{ transform: `translateY(${-offset}px)` }">
        <div v-for="i in d.items" :key="i.id" class="row">
          <NewsItem :type="i.type" :date="dateFmt.format(i.at)" :time="formatTime(i.at)" :text="i.text" />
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
/* The cut card fades out at the bottom, so it reads as more to come, not as a broken card (as in Welcome). */
.viewport.more-below {
  mask-image: linear-gradient(to bottom, #000 calc(100% - 160px), transparent);
}
.list {
  display: flex;
  flex-direction: column;
  gap: var(--rz-spacing-md);
  transition: transform 1.2s cubic-bezier(0.65, 0, 0.35, 1);
}
@media (prefers-reduced-motion: reduce) {
  .list {
    transition: none;
  }
}
.row {
  padding: var(--rz-spacing-lg) var(--rz-spacing-xl);
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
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
