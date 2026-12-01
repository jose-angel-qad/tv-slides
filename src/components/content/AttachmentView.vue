<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import EmptyState from '../feedback/EmptyState.vue'
import MaterialIcon from '../icon/MaterialIcon.vue'
import { useElementSize } from '../../utils/useElementSize'

// Inventory: "Company Update image frame" (Content), now shared by Highlight, Company inherited
// highlight and Company update. One layout for an attached file and optional text:
//
// - The attachment (an image of any aspect ratio, or a PDF) sits on top, centered, at its own
//   aspect ratio (contain), never cropped or stretched, with the card finish on the file itself.
// - A PDF shows as many pages side by side as fit at full height, at most 3. Pages that do not fit
//   are not shown; nothing scrolls or advances inside the slide (A11Y-15).
// - The text sits below in one style (content role), centered, with no hierarchy. Short text leaves
//   the file large; long text takes more room and the file shrinks, always centered horizontally.
//   The file keeps at least 40% of the body height, and the text stops at 10 lines with an
//   ellipsis (the TV is not interactive, so there is no scroll).
// - Inherited content adds one line under the text: "Inherited from", then the network_node icon
//   and the source name together.
// - Every state renders inside one container card (Chart card finish), like the Highlight layout.
// - Loading shows a spinner and a sentence. The spinner stops when the device asks for reduced
//   motion (A11Y-14). No attachment shows the empty state sentence (INFO-20, INFO-21).

export interface AttachmentImage {
  kind: 'image'
  src: string
  alt?: string
}
export interface AttachmentPdf {
  kind: 'pdf'
  /** PDF pages rendered as images, in order. */
  pages: { src: string; alt?: string }[]
  /** Page width / height. Defaults to US Letter portrait. */
  pageAspect?: number
}
export type Attachment = AttachmentImage | AttachmentPdf

const props = withDefaults(
  defineProps<{
    attachment?: Attachment
    text?: string
    inheritedFrom?: string
    loading?: boolean
    emptyTitle?: string
    emptyDetail?: string
    loadingTitle?: string
  }>(),
  { emptyTitle: 'Nothing to show right now', loadingTitle: 'Loading' },
)

// Fixed geometry: the gap between PDF pages (spacing lg, 32 px) and the 3 page maximum.
const PAGE_GAP = 32
const MAX_PAGES = 3
// Inherited icon: matches the 34 px body line it sits on, so it reads as part of the source name.
const INHERITED_ICON = 36

const stage = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(stage)

const pdfPages = computed(() => {
  const a = props.attachment
  if (!a || a.kind !== 'pdf') return []
  const aspect = a.pageAspect ?? 8.5 / 11
  const pageW = height.value * aspect
  const fit = pageW > 0 ? Math.floor((width.value + PAGE_GAP) / (pageW + PAGE_GAP)) : 1
  const n = Math.max(1, Math.min(MAX_PAGES, a.pages.length, fit))
  return a.pages.slice(0, n)
})

const failed = ref(false)
watch(() => props.attachment, () => (failed.value = false))
const hasText = computed(() => !!props.text?.trim())
</script>

<template>
  <div class="rz-attachment-view">
    <!-- One container for every state: the file and its text always render inside this card. -->
    <section class="frame">
      <div v-if="props.loading" class="state" role="status">
        <MaterialIcon class="spinner" name="progress_activity" :size="64" />
        <p class="loading-title">{{ props.loadingTitle }}</p>
      </div>
      <div v-else-if="!props.attachment" class="state">
        <EmptyState icon="image" :title="props.emptyTitle" :detail="props.emptyDetail" />
      </div>
      <div v-else-if="failed" class="state">
        <EmptyState icon="image" title="This file cannot be shown right now" detail="It appears as soon as it loads." />
      </div>
      <template v-else>
        <div ref="stage" class="stage">
          <img
            v-if="props.attachment.kind === 'image'"
            class="file"
            :src="props.attachment.src"
            :alt="props.attachment.alt ?? ''"
            @error="failed = true"
          />
          <div v-else class="pages">
            <img
              v-for="(p, i) in pdfPages"
              :key="i"
              class="file page"
              :src="p.src"
              :alt="p.alt ?? `Page ${i + 1}`"
              @error="failed = true"
            />
          </div>
        </div>
        <div v-if="hasText || props.inheritedFrom" class="caption">
          <p v-if="hasText" class="text">{{ props.text }}</p>
          <p v-if="props.inheritedFrom" class="inherited">
            <span>Inherited from</span>
            <span class="source">
              <MaterialIcon class="inherited-icon" name="network_node" :size="INHERITED_ICON" />
              {{ props.inheritedFrom }}
            </span>
          </p>
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.rz-attachment-view {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-xl);
  display: flex;
  min-height: 0;
}
/* The container: the KPI tile finish (gradient surface). Present in every state. */
.frame {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--rz-spacing-lg);
  padding: var(--rz-spacing-xl);
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
.stage {
  flex: 1 1 0;
  /* The file never gets less than 40% of the container, however long the text is. */
  min-height: 40%;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.file {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: var(--rz-radius-md);
}
.pages {
  height: 100%;
  display: flex;
  justify-content: center;
  gap: var(--rz-spacing-lg);
}
.page {
  height: 100%;
  width: auto;
  max-width: none;
  /* Paper on a dark card needs an edge in Light mode too. */
  border: 1px solid var(--rz-color-border-subtle);
}
.caption {
  flex: 0 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--rz-spacing-xs);
  /* About 90 characters per line: a comfortable reading length at 32 px. */
  max-width: 1600px;
  text-align: center;
}
.text {
  margin: 0;
  font: var(--rz-tv-type-content);
  color: var(--rz-color-text-primary);
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 10;
  line-clamp: 10;
  overflow: hidden;
}
/* "Inherited from" + icon + source name: the icon belongs to the name, centered on its line. */
.inherited {
  margin: 0;
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--rz-spacing-2xs);
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.source {
  display: inline-flex;
  align-items: center;
  gap: var(--rz-spacing-3xs);
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
}
.inherited-icon {
  /* Same color as the source name: the icon and the name are one element. */
  flex: none;
  color: var(--rz-color-text-primary);
}
.state {
  flex: 1;
  align-self: stretch;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--rz-spacing-sm);
}
.spinner {
  color: var(--rz-color-text-secondary);
  animation: rz-spin 1s linear infinite;
}
.loading-title {
  margin: 0;
  font: var(--rz-tv-type-card-title);
  color: var(--rz-color-text-primary);
}
@keyframes rz-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
  }
}
</style>
