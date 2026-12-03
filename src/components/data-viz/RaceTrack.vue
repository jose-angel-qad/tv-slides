<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import StatusIcon from '../status/StatusIcon.vue'
import { STATUS_CONTENT_COLOR, STATUS_SUBTLE_BORDER_COLOR, STATUS_SUBTLE_COLOR, type Status } from '../status/status'
import { useElementSize } from '../../utils/useElementSize'
import RaceCar from './RaceCar.vue'

// Inventory: "Race track" (Data viz). Progress of a run against the schedule as a race: two lanes,
// the actual car on top and the ghost car (where the schedule says the run should be) below, a
// checkered finish line and the time left to finish at its right.
// Lanes are labeled at their start ("Actual", "Pace"), same style, in text/secondary.
// Cars are placed by their nose, clamped to [0, max]. The track starts after the label column plus
// one car length, so a car at 0 has its tail at the label edge and its nose on the start line. The
// distance between the two noses is the units ahead or behind.
// The actual car and its chip carry the one status of this element (secondary feedback). The chip sits
// in lane 1 right after the car's nose (before its tail when there is no room), so it can never clip;
// soft tinted, icon and text in the status content color (on pace: text/secondary, dash). The caller
// writes its scope ("ahead overall"): the chip says what is true since the start.
// Lanes are separated by a dashed line (border/subtle). The finish strip is two squares wide, squares
// text/primary and surface/default, as tall as both lanes. The time group sits at its right, one column of three short lines: "Time to finish" (body,
// text/secondary), the time (KPI primary unit role, text/primary, the only large line), "Started <time>" and
// "ETA <time>" (body, text/secondary), 40 px right of the finish strip. Run complete: `completeText` is the
// whole column. The dashed lane line stops 16 px before the finish strip.
// Fixed geometry (documented): lanes split the height; the car is the lane height minus 8 px, at most
// 300 px long; label column 120 px; finish squares about 20 px.
// Motion: the cars drive from the start line to their positions when the slide appears and ease to
// new ones, over the value duration (0 with reduced motion).
const props = withDefaults(
  defineProps<{
    /** Units produced. */
    value: number
    /** Planned total: the finish line. */
    max: number
    /** Units the schedule says should be done by now: the ghost car. */
    pace: number
    status: Status
    /** Chip text, for example "3,758 pouches ahead overall". */
    pillText?: string
    /** Accessible status name of the chip's icon, for example "Ahead of pace". */
    statusLabel?: string
    /** Time column right of the finish line: label, value ("7h 7m"), start and ETA lines. */
    timeLabel?: string
    /** Time left to finish. Absent: the run is complete and `completeText` is the whole column. */
    timeValue?: string
    completeText?: string
    /** Start moment from the shared day-part helper: "2:25 PM", "Yesterday 10:05 PM". */
    startedTime?: string
    /** Estimated finish moment from the same helper: "9:32 PM", "Tomorrow 12:36 AM". */
    etaTime?: string
    /** Basis of the estimate (title and accessible note), for example "At the current pace of 74/min". */
    timeHint?: string
    /** Accessible summary of the whole track. */
    label: string
    paceLabel?: string
    actualLabel?: string
  }>(),
  { timeLabel: 'Time to finish', completeText: 'Run complete', paceLabel: 'Pace', actualLabel: 'Actual' },
)

const CAR_PAD = 8
const CAR_MAX = 300
const SQUARE = 20
const AIR = 16
// Space between the finish strip and the time column (more than AIR so the column does not crowd the line).
const TIME_GAP = 40
// Dashed lane line stops this far before the finish strip.
const LINE_GAP = 16
const LABEL_W = 120

const root = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(root)
const pillEl = ref<HTMLElement | null>(null)
const timeEl = ref<HTMLElement | null>(null)
// The chip is rendered after the track is measured, so it is observed when it appears.
const pillW = ref(0)
watch(pillEl, (el, _old, onCleanup) => {
  if (!el) return
  const ro = new ResizeObserver(() => (pillW.value = el.offsetWidth))
  ro.observe(el)
  onCleanup(() => ro.disconnect())
}, { flush: 'post' })
const timeSize = useElementSize(timeEl)

// Cars start on the line and drive in once mounted.
// With reduced motion they are in place from the first frame.
const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const go = ref(reduced)
onMounted(() => {
  if (!reduced) requestAnimationFrame(() => requestAnimationFrame(() => (go.value = true)))
})

const geo = computed(() => {
  const lanesH = Math.max(0, height.value)
  const laneH = lanesH / 2
  const carH = Math.max(0, laneH - CAR_PAD)
  const carLen = Math.min(CAR_MAX, carH / (206 / 386))
  const rows = Math.max(2, Math.round(lanesH / SQUARE))
  const sq = lanesH / rows
  const finishLeft = width.value - timeSize.width.value - TIME_GAP - 2 * sq
  return { lanesH, laneH, carLen, rows, sq, finishLeft }
})

const clampF = (v: number) => Math.max(0, Math.min(1, v / (props.max || 1)))
const nose = (v: number) => {
  const g = geo.value
  const start = LABEL_W + g.carLen
  return start + (go.value ? clampF(v) : 0) * (g.finishLeft - start)
}
const actualNose = computed(() => nose(props.value))
const paceNose = computed(() => nose(props.pace))

// Chip: after the nose; before the tail when it would run into the finish line.
const chipX = computed(() => {
  const g = geo.value
  const w = pillW.value
  const after = actualNose.value + AIR
  if (after + w <= g.finishLeft - AIR) return after
  return Math.max(LABEL_W, actualNose.value - g.carLen - AIR - w)
})

const pillColor = computed(() => STATUS_CONTENT_COLOR[props.status])
</script>

<template>
  <div ref="root" class="rz-race-track" role="img" :aria-label="props.label">
    <template v-if="width && height">
      <span class="lane-label" :style="{ top: `${geo.laneH / 2}px` }">{{ props.actualLabel }}</span>
      <span class="lane-label" :style="{ top: `${geo.laneH * 1.5}px` }">{{ props.paceLabel }}</span>

      <div class="lane-line" :style="{ top: `${geo.laneH}px`, width: `${Math.max(0, geo.finishLeft - LINE_GAP)}px` }" />

      <div class="car" :style="{ top: `${CAR_PAD / 2}px`, transform: `translateX(${actualNose - geo.carLen}px)` }">
        <RaceCar variant="actual" :status="props.status" :size="geo.carLen" />
      </div>
      <div class="car" :style="{ top: `${geo.laneH + CAR_PAD / 2}px`, transform: `translateX(${paceNose - geo.carLen}px)` }">
        <RaceCar variant="ghost" :size="geo.carLen" />
      </div>

      <div
        v-if="props.pillText"
        ref="pillEl"
        class="pill"
        :style="{
          top: `${geo.laneH / 2}px`,
          transform: `translate(${chipX}px, -50%)`,
          color: pillColor,
          background: STATUS_SUBTLE_COLOR[props.status],
          borderColor: STATUS_SUBTLE_BORDER_COLOR[props.status],
        }"
      >
        <StatusIcon :status="props.status" :size="32" :label="props.statusLabel" />
        <span>{{ props.pillText }}</span>
      </div>

      <svg class="finish" :style="{ left: `${geo.finishLeft}px`, top: 0 }" :width="2 * geo.sq" :height="geo.lanesH" aria-hidden="true">
        <template v-for="row in geo.rows" :key="row">
          <rect v-for="col in 2" :key="col" :x="(col - 1) * geo.sq" :y="(row - 1) * geo.sq" :width="geo.sq" :height="geo.sq" :class="(row + col) % 2 ? 'dark' : 'light'" />
        </template>
      </svg>
    </template>
    <div ref="timeEl" class="time" :title="props.timeHint">
      <template v-if="props.timeValue !== undefined">
        <span class="time-label">{{ props.timeLabel }}</span>
        <span class="time-value">{{ props.timeValue }}</span>
      </template>
      <span v-else class="time-complete">{{ props.completeText }}</span>
      <template v-if="props.timeValue !== undefined">
        <span v-if="props.startedTime" class="time-line">Started {{ props.startedTime }}</span>
        <span v-if="props.etaTime" class="time-line">ETA {{ props.etaTime }}</span>
      </template>
      <span v-if="props.timeHint" class="sr-only">{{ props.timeHint }}</span>
    </div>
  </div>
</template>

<style scoped>
.rz-race-track {
  position: relative;
  flex: 1;
  min-height: 0;
  min-width: 0;
}
.pill {
  position: absolute;
  left: 0;
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-2xs);
  /* Fixed geometry: 48 px chip (32 px icon plus 8 px air above and below); 1 px border, as the status badges. */
  height: 48px;
  padding: 0 var(--rz-spacing-sm) 0 var(--rz-spacing-xs);
  border: 1px solid;
  border-radius: var(--rz-radius-full);
  font: var(--rz-tv-type-body-strong);
  white-space: nowrap;
  transition: transform var(--rz-motion-duration-value) var(--rz-motion-easing);
}
.lane-label {
  position: absolute;
  left: 0;
  transform: translateY(-50%);
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-secondary);
}
.time {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  white-space: nowrap;
}
.time-label,
.time-line {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
/* Visually hidden (1 px clip), still read by assistive technology. */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.time-complete {
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
}
.time-value {
  font: var(--rz-tv-type-kpi-primary-unit);
  color: var(--rz-color-text-primary);
}
.lane-line {
  position: absolute;
  left: 0;
  height: 0;
  /* 2 px: the chart axis stroke (chartGeometry AXIS_STROKE). */
  border-top: 2px dashed var(--rz-color-border-subtle);
}
.car {
  position: absolute;
  left: 0;
  transition: transform var(--rz-motion-duration-value) var(--rz-motion-easing);
}
.finish {
  position: absolute;
}
.dark {
  fill: var(--rz-color-text-primary);
}
.light {
  fill: var(--rz-color-surface-default);
}
</style>
