<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import MaterialIcon, { type MaterialIconName } from '../icon/MaterialIcon.vue'
import { STATUS_CONTENT_COLOR, STATUS_SUBTLE_BORDER_COLOR, STATUS_SUBTLE_COLOR, type Status } from '../status/status'
import { formatDuration } from '../../utils/format'
import { CYCLE_LABEL_GUTTER, HBAR_THICKNESS, barRadius } from './chartGeometry'

// Chart marks use the data and FILL tokens (data/neutral, status/warning/fill, status/negative/fill), one color per state
// across the slide's bars, zones, history cells and legend; text and icons keep the content tokens.
// Inventory: "Cycle bars" (Data viz). Unit free: pass minutes (default label) or seconds with a `format` (Run (Fast Cycles), m:ss). One asset's open cycle as ONE horizontal bar on a time scale shared by
// every row of a run (Cycles). The bar is a whole color by phase, not segments: data/neutral within the target
// T, status/warning/content past T (overrun, inside the grace period), status/negative/content past T + grace.
// An Inactive asset draws the same solid bar (color = timing); the state icon before the asset name says Inactive.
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
    /** Elapsed time of the open cycle, in the same unit as target, grace and max (minutes in Cycles, seconds in Run (Fast Cycles)). */
    elapsed?: number | null
    /** Target cycle duration T. Absent: no phases, the bar is data/neutral. */
    target?: number | null
    /** Grace period after T (0: none). */
    grace?: number
    /** Right end of the track (cycleScaleMax). */
    max: number
    /** End label text from the elapsed value. Default: formatDuration (minutes, "1h 35m"). */
    format?: (value: number) => string
    /** Right gutter (room for a clamped bar's label), px. Must match Cycle target guides. Default CYCLE_LABEL_GUTTER. */
    gutter?: number
    /** Text halo color: the surface behind the bars. Default surface/default; pass surface/sunken on a sunken section. */
    halo?: string
    message?: CycleBarsMessage
    /** Accessible description of the whole row. */
    label?: string
  }>(),
  { grace: 0, format: formatDuration, gutter: CYCLE_LABEL_GUTTER, halo: 'var(--rz-color-surface-default)' },
)

const pct = (v: number) => Math.max(0, Math.min(100, (v / props.max) * 100))
const elapsed = computed(() => (props.elapsed && props.elapsed > 0 ? props.elapsed : 0))
const phase = computed(() => {
  if (!props.target || elapsed.value <= props.target) return 'within'
  return elapsed.value <= props.target + props.grace ? 'overrun' : 'past-grace'
})
const clamped = computed(() => elapsed.value > props.max)
const vars = computed(() => ({
  '--bar-h': `${HBAR_THICKNESS}px`,
  '--block-h': `${HBAR_THICKNESS * 2}px`,
  '--bar-r': `${barRadius(HBAR_THICKNESS)}px`,
  '--gutter': `${props.gutter}px`,
  '--halo': props.halo,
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
// The label always sits right of the bar end; when it would touch the target line it moves to just right of it.
const placement = computed(() => {
  if (!trackW.value || !labelW.value) return { left: `calc(${pct(elapsed.value)}% + ${LABEL_GAP}px)` }
  let left = (pct(elapsed.value) / 100) * trackW.value + LABEL_GAP
  if (props.target) {
    const l = (pct(props.target) / 100) * trackW.value
    if (left < l + LINE_HALF + LABEL_GAP && left + labelW.value + LABEL_GAP > l - LINE_HALF) left = l + LINE_HALF + LABEL_GAP
  }
  return { left: `${left}px` }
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
      <div v-if="elapsed" class="bar" :class="[phase, { cut: clamped }]" :style="{ width: `${pct(elapsed)}%` }" />
      <span v-if="elapsed" ref="labelEl" class="end-label" :style="{ left: placement.left }">{{ props.format(props.elapsed!) }}</span>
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
  background: var(--rz-color-status-warning-fill);
}
.bar.past-grace {
  background: var(--rz-color-status-negative-fill);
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
  /* Halo in the surface behind the chart (prop halo) keeps the number readable over the target line and zones. */
  paint-order: stroke;
  -webkit-text-stroke: 8px var(--halo); /* rz-raw: halo width, fixed geometry */
  stroke-linejoin: round;
}
</style>
