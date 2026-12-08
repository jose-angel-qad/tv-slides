<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import MaterialIcon, { type MaterialIconName } from '../icon/MaterialIcon.vue'
import { STATUS_CONTENT_COLOR, STATUS_SUBTLE_BORDER_COLOR, STATUS_SUBTLE_COLOR, type Status } from '../status/status'
import { formatDuration } from '../../utils/format'
import { CYCLE_LABEL_GUTTER, HBAR_THICKNESS, barRadius, hatchCss } from './chartGeometry'

// Inventory: "Cycle bars" (Data viz). One asset's open cycle as ONE horizontal bar on a time scale shared by
// every row of a run (Cycles). The bar is a whole color by phase, not segments: data/neutral within the target
// T, status/warning/content past T (overrun, inside the grace period), status/negative/content past T + grace.
// Inactive asset (`inactive`): the whole bar is a hatch (hatchCss) tinted by the same phases (neutral, warning, negative).
// No second bar. A phase is strictly greater than its limit; with no grace the bar goes from neutral to
// red at T; without a target the bar stays data/neutral.
// The target line and the zones are NOT drawn here: Cycle target guides draws them once, as one continuous
// layer through the whole table, with the same insets (this component's right gutter, CYCLE_LABEL_GUTTER) so
// x matches. The only number is the elapsed time after the end of the bar (chart-value). The label sits at the bar
// end; when its box (plus an 8 px clearance) would touch the target line it moves to just right of it, so a number
// never sits on the line and the line stays continuous (it measures the track and the label with a
// ResizeObserver). A bar past `max` clamps at the track end with a cut (a slanted gap) and the label keeps the
// true value, placed in the gutter.
// The clamp cut is a mask on the bar: `#000` is only the mask's opaque stop (the color is ignored), not a
// design color.
// Geometry: one thickness (HBAR_THICKNESS 32), end corners min(10, thickness x 0.15), bars centered in a 64 px
// block (thickness x 2, fixed geometry) so y is identical in every row.
// Message band (Rejected, No product): `message` replaces the bar with a band over the whole width of the block,
// 64 px high, radius md, status subtle background and subtle-border, icon 32 px and label (body-strong) in
// status/{status}/content. It is secondary feedback, not a Status band.
export interface CycleBarsMessage {
  text: string
  status: Exclude<Status, 'neutral'>
  icon: MaterialIconName
}
const props = withDefaults(
  defineProps<{
    elapsedMinutes?: number | null
    /** Target cycle duration T in minutes. Absent: no phases, the bar is data/neutral. */
    target?: number | null
    /** Grace period after T in minutes (0: none). */
    grace?: number
    /** Right end of the track in minutes (cycleScaleMax). */
    max: number
    message?: CycleBarsMessage
    /** Inactive asset: the bar is a hatch tinted by phase (text/secondary, warning, negative). */
    inactive?: boolean
    /** Accessible description of the whole row. */
    label?: string
  }>(),
  { grace: 0, inactive: false },
)

const pct = (v: number) => Math.max(0, Math.min(100, (v / props.max) * 100))
const elapsed = computed(() => (props.elapsedMinutes && props.elapsedMinutes > 0 ? props.elapsedMinutes : 0))
const phase = computed(() => {
  if (!props.target || elapsed.value <= props.target) return 'within'
  return elapsed.value <= props.target + props.grace ? 'overrun' : 'past-grace'
})
// Inactive: the same 45 degree stripes as the in-progress hatch (hatchCss). Hatch = state (not cooking), color = timing:
// text/secondary within T, warning past T, negative past T + grace (same tokens as the solid bars).
const inactiveHatch = computed(() =>
  hatchCss(
    phase.value === 'overrun'
      ? 'var(--rz-color-status-warning-content)'
      : phase.value === 'past-grace'
        ? 'var(--rz-color-status-negative-content)'
        : 'var(--rz-color-text-secondary)',
  ),
)
const clamped = computed(() => elapsed.value > props.max)
const vars = computed(() => ({
  '--bar-h': `${HBAR_THICKNESS}px`,
  '--block-h': `${HBAR_THICKNESS * 2}px`,
  '--bar-r': `${barRadius(HBAR_THICKNESS)}px`,
  '--gutter': `${CYCLE_LABEL_GUTTER}px`,
}))

// End label placement (see the header comment). LABEL_GAP = spacing/xs (8 px), the same gap after the bar end,
// after the line and before it; LINE_HALF = half of the 3 px line stroke.
const LABEL_GAP = 8
const LINE_HALF = 1.5
const trackEl = ref<HTMLElement>()
const labelEl = ref<HTMLElement>()
const trackW = ref(0)
const labelW = ref(0)
let ro: ResizeObserver | undefined
const measure = () => {
  trackW.value = trackEl.value?.offsetWidth ?? 0
  labelW.value = labelEl.value?.offsetWidth ?? 0
}
onMounted(() => {
  ro = new ResizeObserver(measure)
  watch([trackEl, labelEl], () => {
    ro?.disconnect()
    ;[trackEl.value, labelEl.value].forEach((e) => e && ro!.observe(e))
    measure()
  }, { immediate: true, flush: 'post' })
})
onBeforeUnmount(() => ro?.disconnect())
const labelLeft = computed(() => {
  if (!trackW.value || !labelW.value) return `calc(${pct(elapsed.value)}% + ${LABEL_GAP}px)`
  let left = (pct(elapsed.value) / 100) * trackW.value + LABEL_GAP
  if (props.target) {
    const l = (pct(props.target) / 100) * trackW.value
    if (left < l + LINE_HALF + LABEL_GAP && left + labelW.value + LABEL_GAP > l - LINE_HALF) left = l + LINE_HALF + LABEL_GAP
  }
  return `${left}px`
})
</script>

<template>
  <div class="rz-cycle-bars" :style="vars" role="img" :aria-label="props.label">
    <div
      v-if="props.message"
      class="message"
      :style="{
        color: STATUS_CONTENT_COLOR[props.message.status],
        background: STATUS_SUBTLE_COLOR[props.message.status],
        borderColor: STATUS_SUBTLE_BORDER_COLOR[props.message.status],
      }"
    >
      <MaterialIcon :name="props.message.icon" :size="32" />
      <span>{{ props.message.text }}</span>
    </div>
    <div v-else ref="trackEl" class="track" aria-hidden="true">
      <div v-if="elapsed" class="bar" :class="[props.inactive ? 'inactive' : phase, { cut: clamped }]" :style="{ width: `${pct(elapsed)}%` }" />
      <span v-if="elapsed" ref="labelEl" class="end-label" :style="{ left: labelLeft }">{{ formatDuration(props.elapsedMinutes!) }}</span>
    </div>
  </div>
</template>

<style scoped>
.rz-cycle-bars {
  position: relative;
  flex: 1;
  min-width: 0;
  height: var(--block-h);
}
.track {
  position: absolute;
  inset: 0 var(--gutter) 0 0;
}
.message {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-xs);
  height: 100%;
  margin-left: var(--rz-spacing-2xs);
  padding: 0 var(--rz-spacing-md);
  border: 1px solid;
  border-radius: var(--rz-radius-md);
  font: var(--rz-tv-type-body-strong);
  white-space: nowrap;
}
.bar {
  position: absolute;
  top: 50%;
  left: 0;
  height: var(--bar-h);
  transform: translateY(-50%);
  border-radius: 0 var(--bar-r) var(--bar-r) 0;
  background: var(--rz-color-data-neutral);
}
.bar.overrun {
  background: var(--rz-color-status-warning-content);
}
.bar.inactive {
  background: v-bind(inactiveHatch);
}
.bar.past-grace {
  background: var(--rz-color-status-negative-content);
}
.bar.cut {
  /* Clamped bar: a 4 px slanted gap, 24 px before the track end, cut out of the bar (mask, so the zone shows through). Fixed geometry. */
  mask-image: linear-gradient(105deg, #000 calc(100% - 28px), transparent calc(100% - 28px) calc(100% - 24px), #000 calc(100% - 24px));
}
.end-label {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  font: var(--rz-tv-type-chart-value);
  color: var(--rz-color-text-primary);
  white-space: nowrap;
}
</style>
