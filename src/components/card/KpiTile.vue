<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import StatusBand from '../status/StatusBand.vue'
import type { FillStatus } from '../status/status'

// Inventory: "KPI tile, large" (Card). The primary KPI: the answer to the slide's question.
// Feedback is only the Status band, always visible at the bottom (no badge).
// Value Geist Bold 136 with an optional unit ("of 22,900") on the same baseline.
// The card never grows: when a long value does not fit the width, the value steps down
// (136, 120, 104, 88 px). Steps, not fluid shrink-to-fit, so the size does not jitter on
// every update. Values from 100 million up arrive compact ("123.4M").
// Optional `visual` slot: a graphic to the LEFT of the value (the Speed gauge of Run speed). It takes the
// space the value leaves; the visual has a fixed column (CSS variable --kpi-visual-width, 50% by default) and the value fills the rest, left aligned,
// centered vertically on the graphic, left aligned.
// Optional `detail` slot: one line under the value, left aligned, for a short qualifier (the pace of Run speed).
// `titleHidden` keeps the title for assistive technology only (visually hidden, no space), for a hero
// whose graphic and unit already say what it is.
const props = defineProps<{
  title: string
  subtitle?: string
  value: string
  unit?: string
  titleHidden?: boolean
  /** The title wraps instead of being cut with an ellipsis (a long characteristic name, INFO-23). Off by default. */
  titleWrap?: boolean
  /** `secondary` uses the KPI secondary value and unit roles (104 / 32 px), stepping down (88, 72, 56) only when the value does not fit. Default `primary` (136 with steps). */
  valueRole?: 'primary' | 'secondary'
  bandStatus: FillStatus
  bandText: string
}>()

const STEPS = [136, 120, 104, 88, 72, 56]
// Secondary role: starts at its own role size (104) and uses the same lower steps.
const SECONDARY_STEPS = [104, 88, 72, 56]
const steps = () => (props.valueRole === 'secondary' ? SECONDARY_STEPS : STEPS)
const size = ref(props.valueRole === 'secondary' ? SECONDARY_STEPS[0] : STEPS[0])
const body = ref<HTMLElement | null>(null)
const figure = ref<HTMLElement | null>(null)
const valueCol = ref<HTMLElement | null>(null)

async function fit() {
  if (!body.value || !figure.value) return
  const box = () => (valueCol.value ?? body.value!).clientWidth
  for (const s of steps()) {
    size.value = s
    await nextTick()
    if (figure.value.scrollWidth <= box()) return
  }
}

let ro: ResizeObserver | undefined
onMounted(async () => {
  await document.fonts?.ready
  fit()
  ro = new ResizeObserver(() => fit())
  if (body.value) ro.observe(body.value)
})
onBeforeUnmount(() => ro?.disconnect())
watch(() => [props.value, props.unit, props.valueRole], () => fit())
</script>

<template>
  <section class="rz-tile rz-kpi-tile">
    <div class="content">
      <div class="titles" :class="{ hidden: props.titleHidden, wrap: props.titleWrap }">
        <h2 class="title">{{ props.title }}</h2>
        <p v-if="props.subtitle" class="subtitle">{{ props.subtitle }}</p>
      </div>
      <div ref="body" class="body" :class="{ 'with-visual': $slots.visual }">
        <div v-if="$slots.visual" class="visual"><slot name="visual" /></div>
        <div ref="valueCol" class="value-col">
          <div ref="figure" class="figure">
            <span class="value" :class="{ secondary: props.valueRole === 'secondary' }" :style="props.valueRole === 'secondary' && size === SECONDARY_STEPS[0] ? undefined : { fontSize: `${size}px` }">{{ props.value }}</span>
            <span v-if="props.unit" class="unit" :class="{ secondary: props.valueRole === 'secondary' }">{{ props.unit }}</span>
          </div>
          <div v-if="$slots.detail" class="detail"><slot name="detail" /></div>
        </div>
      </div>
    </div>
    <StatusBand :status="props.bandStatus" :text="props.bandText" />
  </section>
</template>

<style scoped src="./tile.css"></style>
<style scoped>
.content {
  --pad-bottom: var(--rz-spacing-lg);
  --gap: var(--rz-spacing-sm);
}
.figure {
  gap: var(--rz-spacing-sm);
}
.value {
  font: var(--rz-tv-type-kpi-primary-value);
}
.unit {
  font: var(--rz-tv-type-kpi-primary-unit);
}
.value.secondary {
  font: var(--rz-tv-type-kpi-secondary-value);
}
.unit.secondary {
  font: var(--rz-tv-type-kpi-secondary-unit);
}
/* Wrapping title: the name is never cut. */
.titles.wrap,
.titles.wrap .title {
  white-space: normal;
  overflow: visible;
}
/* Visually hidden title: still read by assistive technology, takes no space. */
.titles.hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
/* Value column: the whole body without a visual (value at the bottom, as before). */
.value-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}
.body.with-visual {
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: var(--rz-spacing-lg);
}
.visual {
  /* Fixed column (--kpi-visual-width, set by the slide) so the graphic and the value keep their place in every state. */
  /* The graphic bleeds into the tile's padding (24 px above, 12 px below) to get the height. */
  margin: calc(-1 * var(--rz-spacing-md)) 0 calc(-1 * var(--rz-spacing-xs));
  flex: 0 0 var(--kpi-visual-width, 50%);
  align-self: stretch;
  min-width: 0;
  display: flex;
}
/* Detail line under the value: nowrap, 12 px (spacing-sm) below it. */
.detail {
  margin-top: var(--rz-spacing-sm);
  white-space: nowrap;
}
/* With a visual: the rest of the body. */
.with-visual .value-col {
  flex: 1;
  justify-content: center;
}
</style>
