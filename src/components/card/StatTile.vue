<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { MaterialIconName } from '../icon/MaterialIcon.vue'
import StatusLine from '../status/StatusLine.vue'
import type { Status } from '../status/status'

// Inventory: "Stat tile" (Card). A secondary KPI: smaller value, feedback only as the Status line
// (badge) in a 76 px Footer on color/surface/raised. Same frame as "KPI tile, large", so the
// footer starts at the same height as the Status band and both share one center line.
// Extra context ("8h 22m left") goes in the subtitle under the title.
const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    value: string
    unit?: string
    status?: Status
    statusText?: string
    /** Replaces the status glyph in the footer (Operations: the star level of the shift OEE). */
    statusIcon?: MaterialIconName
    showStatus?: boolean
    /** Leaves the footer's height empty and transparent (no band) so the value sits on the same baseline as a neighbor tile that shows a status. */
    reserveFooter?: boolean
    /** Steps the value down (104, 88, 72, 56 px) when it does not fit the width, like the KPI tile. Off by default. */
    fit?: boolean
  }>(),
  { showStatus: true, reserveFooter: false, fit: false },
)

const STEPS = [104, 88, 72, 56]
const size = ref(STEPS[0])
const body = ref<HTMLElement | null>(null)
const figure = ref<HTMLElement | null>(null)
async function fitValue() {
  if (!props.fit || !body.value || !figure.value) return
  for (const s of STEPS) {
    size.value = s
    await nextTick()
    if (figure.value.scrollWidth <= body.value.clientWidth) return
  }
}
let ro: ResizeObserver | undefined
onMounted(async () => {
  if (!props.fit) return
  await document.fonts?.ready
  fitValue()
  ro = new ResizeObserver(() => fitValue())
  if (body.value) ro.observe(body.value)
})
onBeforeUnmount(() => ro?.disconnect())
watch(() => [props.value, props.unit, props.fit], () => fitValue())
</script>

<template>
  <section class="rz-tile rz-stat-tile">
    <div class="content">
      <div class="titles">
        <h2 class="title">{{ props.title }}</h2>
        <p v-if="props.subtitle" class="subtitle">{{ props.subtitle }}</p>
      </div>
      <div ref="body" class="body">
        <div ref="figure" class="figure">
          <span class="value" :style="fit ? { fontSize: `${size}px` } : undefined">{{ props.value }}</span>
          <span v-if="props.unit" class="unit">{{ props.unit }}</span>
        </div>
      </div>
    </div>
    <div v-if="props.showStatus && props.statusText" class="footer">
      <StatusLine :status="props.status" :text="props.statusText" :icon="props.statusIcon" />
    </div>
    <div v-else-if="props.reserveFooter" class="footer spacer" aria-hidden="true" />
  </section>
</template>

<style scoped src="./tile.css"></style>
<style scoped>
.content {
  /*
   * 36 px bottom (lg + 3xs) puts the 104 px value on the same baseline as the 136 px KPI value.
   * Figma uses 37; snapped to the 4 px grid, within 1 px of Figma.
   */
  --pad-bottom: calc(var(--rz-spacing-lg) + var(--rz-spacing-3xs));
  --gap: var(--rz-spacing-md);
}
.figure {
  gap: var(--rz-spacing-2xs);
}
.value {
  font: var(--rz-tv-type-kpi-secondary-value);
}
.unit {
  font: var(--rz-tv-type-kpi-secondary-unit);
}
.footer {
  flex: none;
  display: flex;
  align-items: center;
  height: 76px;
  padding: 0 var(--rz-spacing-xl);
  background: var(--rz-color-surface-raised);
}
.footer.spacer {
  background: transparent;
}
</style>
