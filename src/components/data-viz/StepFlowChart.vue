<script setup lang="ts">
import { computed, ref } from 'vue'
import StatusIcon from '../status/StatusIcon.vue'
import { formatCount } from '../../utils/format'
import { useElementSize } from '../../utils/useElementSize'
import { AXIS_STROKE, TARGET_DASH, TARGET_STROKE, barWidth, vBarPath } from './chartGeometry'
import { mostWaiting, outsideSafeRange, type FlowStep, type SafeRange } from './stepFlow'
export type { FlowStep } from './stepFlow'

// Inventory: "Step flow chart" (Data viz). Where work piles up between steps (Line balance).
// Steps in process order, left to right, one label column each: step name (wraps, never rotated) and
// its completed count ("148 done"). Each step owns one queue: a vertical bar on the step's right
// boundary, so the queue after the last step is drawn like the rest. All queues share one scale from
// zero, with the value above each bar. Small ticks on the axis mark the step boundaries.
// The largest queue (every tied queue) is the answer: bar in text/primary and a surface/raised plate
// behind a larger value. Status comes only from the safe range: a queue outside it is negative (bar and
// value in status/negative/content, negative icon). Without a range nothing carries a status.
// The safe range bounds are dashed text/secondary lines labeled at the right end ("Upper limit 40");
// the lower one only when above 0. A missing bound draws no line.
// Geometry from chartGeometry: the pitch of one step is the bar slot (bar 62% up to 104 px), radius
// min(10, bar x 0.15), data/axis baseline.
const props = defineProps<{ steps: FlowStep[]; safeRange?: SafeRange }>()

const most = computed(() => mostWaiting(props.steps))
const upper = computed(() => props.safeRange?.upper)
const lower = computed(() => (props.safeRange?.lower != null && props.safeRange.lower > 0 ? props.safeRange.lower : undefined))
const max = computed(() => Math.max(...props.steps.map((s) => s.waiting), upper.value ?? 0, lower.value ?? 0, 1))

const plotEl = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(plotEl)
// Room at the right end for the limit label (fixed geometry: "Upper limit 1,000" at body size is about
// 200 px, plus half of the widest bar), otherwise half a step so the last queue never touches the edge.
const LIMIT_END = 256
const hasLimit = computed(() => upper.value != null || lower.value != null)
const n = computed(() => Math.max(props.steps.length, 1))
const end = computed(() => (hasLimit.value ? LIMIT_END : 0))
const pitch = computed(() => (hasLimit.value ? Math.max(width.value - end.value, 1) / n.value : (width.value || 1) / (n.value + 0.5)))
// Room above the tallest bar for the answer plate.
const TOP = 104
const TICK = 12
const base = computed(() => height.value - AXIS_STROKE / 2 - TICK)
const y = (v: number) => base.value - (v / max.value) * (base.value - TOP)

const bars = computed(() =>
  props.steps.map((s, i) => {
    const cx = (i + 1) * pitch.value
    const w = barWidth(pitch.value)
    const top = Math.min(y(s.waiting), base.value - 4)
    const isMost = most.value.ids.includes(s.id)
    const negative = outsideSafeRange(s.waiting, props.safeRange)
    return { id: s.id, value: s.waiting, cx, top, isMost, negative, d: s.waiting > 0 ? vBarPath(cx - w / 2, top, w, base.value) : '' }
  }),
)
const fill = (b: { isMost: boolean; negative: boolean }) =>
  b.negative ? 'var(--rz-color-status-negative-content)' : b.isMost ? 'var(--rz-color-text-primary)' : 'var(--rz-color-data-neutral)'
const ticks = computed(() => Array.from({ length: props.steps.length + 1 }, (_, i) => i * pitch.value))
</script>

<template>
  <div class="rz-step-flow">
    <div ref="plotEl" class="plot">
      <svg v-if="width && height" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" aria-hidden="true">
        <path v-for="b in bars" :key="b.id" :d="b.d" :fill="fill(b)" />
        <line :x1="0" :x2="width" :y1="base" :y2="base" stroke="var(--rz-color-data-axis)" :stroke-width="AXIS_STROKE" />
        <line
          v-for="(t, i) in ticks"
          :key="'t' + i"
          :x1="Math.min(Math.max(t, AXIS_STROKE / 2), width - AXIS_STROKE / 2)"
          :x2="Math.min(Math.max(t, AXIS_STROKE / 2), width - AXIS_STROKE / 2)"
          :y1="base"
          :y2="base + TICK"
          stroke="var(--rz-color-data-axis)"
          :stroke-width="AXIS_STROKE"
        />
        <line
          v-for="l in [upper, lower].filter((v): v is number => v != null)"
          :key="'l' + l"
          :x1="0"
          :x2="width"
          :y1="y(l)"
          :y2="y(l)"
          stroke="var(--rz-color-text-secondary)"
          :stroke-width="TARGET_STROKE"
          :stroke-dasharray="TARGET_DASH"
        />
      </svg>
      <div v-if="upper != null" class="limit-label" :style="{ top: `${y(upper)}px` }">Upper limit {{ formatCount(upper) }}</div>
      <div v-if="lower != null" class="limit-label" :style="{ top: `${y(lower)}px` }">Lower limit {{ formatCount(lower) }}</div>
      <div v-for="b in bars" :key="'v' + b.id" class="wip" :class="{ most: b.isMost, negative: b.negative }" :style="{ left: `${b.cx}px`, top: `${b.top}px` }">
        <span class="wip-value">
          <StatusIcon v-if="b.negative" status="negative" :size="b.isMost ? 44 : 36" label="Outside the safe range" />
          {{ formatCount(b.value) }}
        </span>
      </div>
    </div>
    <div class="labels" :style="{ gridTemplateColumns: `repeat(${props.steps.length}, ${pitch}px)` }">
      <div v-for="s in props.steps" :key="s.id" class="step">
        <span class="name">{{ s.name }}</span>
        <span class="done">{{ formatCount(s.completed) }} done</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rz-step-flow {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: var(--rz-spacing-xs);
}
.plot {
  position: relative;
  flex: 1;
  min-height: 0;
}
.plot svg {
  display: block;
  overflow: visible;
}
.wip {
  position: absolute;
  transform: translate(-50%, -100%);
  padding-bottom: var(--rz-spacing-xs);
  white-space: nowrap;
}
.wip-value {
  display: inline-flex;
  align-items: center;
  gap: var(--rz-spacing-2xs);
  padding: 0 var(--rz-spacing-2xs);
  border-radius: var(--rz-radius-md);
  /* Card surface behind the value, so a limit line never runs through the digits. */
  background: var(--rz-color-surface-default);
  font: var(--rz-tv-type-chart-value);
  color: var(--rz-color-text-primary);
}
.wip.most .wip-value {
  /* The answer: larger value on a raised plate. */
  padding: var(--rz-spacing-2xs) var(--rz-spacing-sm);
  background: var(--rz-color-surface-raised);
  font: var(--rz-tv-type-kpi-primary-unit);
}
.wip.negative .wip-value {
  color: var(--rz-color-status-negative-content);
}
.limit-label {
  position: absolute;
  right: 0;
  transform: translateY(-100%);
  padding-bottom: var(--rz-spacing-3xs);
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.labels {
  display: grid;
}
/* A step label takes its step's pitch, centered under it. */
.step {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 var(--rz-spacing-3xs);
  text-align: center;
}
.name {
  overflow-wrap: break-word;
  max-width: 100%;
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
}
.done {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
</style>
