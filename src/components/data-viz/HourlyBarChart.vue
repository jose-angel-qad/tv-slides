<script setup lang="ts">
import { computed, onMounted, ref, useId } from 'vue'
import dangerousSvg from '@material-symbols/svg-600/outlined/dangerous-fill.svg?raw'
import { formatCount, formatHour } from '../../utils/format'
import { AXIS_STROKE, HATCH_PERIOD, HATCH_STRIPE, HATCH_TINT, TARGET_DASH, TARGET_STROKE, barWidth, vBarPath } from './chartGeometry'

// One metric over the shift's hours, drawn 1:1 in canvas pixels.
// Visual language follows Tremor / shadcn bar charts: faint gridlines, y-axis ticks,
// rounded bar tops, quiet axis labels. Values sit above each bar with a halo, plus a surface
// plate when the target line crosses the label, so the line never cuts through them. The current hour is filled with diagonal stripes.
// The target line is labeled at its right end ("Target / 440"), not in the legend.
// Below-target bars use status/negative/content, and their values carry the filled status icon
// (dangerous, octagon) so color is never the only signal. On-target bars use data/neutral; the
// in-progress hour is hatched data/neutral.

export interface HourPoint {
  hour: Date
  value: number
  /** An hour with no data (invalid hour): the slot and its tick stay, no bar and no label. `value` is ignored. */
  empty?: boolean
  /** A finished hour that stopped (no output). The bar is zero, so its "0" takes the negative color and the status icon: a stop, not a missing bar. Needs no target. */
  stopped?: boolean
}

const props = withDefaults(
  defineProps<{
    points: HourPoint[]
    target?: number
    /**
     * Target per hour, aligned with `points`. Drawn as a step line that moves at the hours where the
     * target changes and breaks at `null` (an hour with no target). The right-end label shows the last
     * non-null target. Overrides `target`; without it the single `target` draws a flat line.
     */
    targets?: (number | null)[]
    /**
     * Largest value a bar is drawn at. Taller bars stop at it and their label still shows the real
     * value, so one great hour does not squash the others (OEE passes 120).
     */
    valueCap?: number
    currentIndex?: number
    width: number
    height: number
    /** Formats values, ticks and the target. Defaults to whole counts; OEE passes one-decimal percent. */
    format?: (n: number) => string
    /** Formats y-axis ticks. Defaults to `format`. */
    tickFormat?: (n: number) => string
    /**
     * Values that get a gridline and an axis label, for scales with meaningful steps (OEE passes 50 and 100).
     * The axis ends at the largest one, or at the tallest bar if higher. Defaults to every other nice step.
     */
    gridValues?: number[]
    /**
     * Indexes of the below-target bars that carry the status icon. Without it every below-target bar
     * has one. Below-target bars keep the status color either way (status economy: one icon on the worst bar).
     */
    iconIndexes?: number[]
    /**
     * Room above the plot for value labels, in px (default 52). A chart whose axis already leaves
     * headroom above the tallest bar can pass less and give the height to the plot.
     */
    topInset?: number
    /** Dims the tick labels of the empty slots after the current hour, so they do not read as missing data. */
    fadeFutureTicks?: boolean
  }>(),
  { currentIndex: -1, format: (n: number) => formatCount(n) },
)
const fmt = (n: number) => props.format(n)

// Target of hour i: the per-hour target when given, else the single target.
const targetAt = (i: number): number | null => (props.targets ? (props.targets[i] ?? null) : (props.target ?? null))
// The label at the right end reads the latest target.
const lastTarget = computed<number | null>(() => {
  if (!props.targets) return props.target ?? null
  for (let i = props.targets.length - 1; i >= 0; i--) if (props.targets[i] != null) return props.targets[i]
  return null
})
// Above or below is decided on the value as shown (one decimal), so the label and the color never disagree.
const round1 = (n: number) => Math.round(n * 10) / 10
// A bar is drawn up to the cap; its label keeps the real value.
const drawn = (v: number) => (props.valueCap != null ? Math.min(v, props.valueCap) : v)

// The target line is labeled at its right end ("Target" over the value). The label column is
// sized to the target's digits, so there is no wasted space and larger targets (5,000) still fit.
const AXIS_W = 88 // y-axis labels
const TICK_ROW = 56 // x-axis labels
const TOP = computed(() => props.topInset ?? 52) // room for value labels above the tallest bar
const LABEL_GAP = 16
const TICK_CENTER = 36 // axis line to the center of the x-axis labels (Figma: 34 px label box, top 19 px below the axis)
// Value label row: 36 px tall, 12 px above the bar (Figma uses 14, snapped to the 4 px grid).
const VALUE_ROW = 36
const VALUE_GAP = 12

const plotX = AXIS_W
const targetLabelW = computed(() => {
  if (lastTarget.value == null) return 0
  const digits = fmt(lastTarget.value).length
  return LABEL_GAP + Math.max(86, Math.ceil(digits * 18)) // "Target" at 28 px ~ 86 px; digits at 28 px ~ 17 px
})
const plotW = computed(() => props.width - AXIS_W - targetLabelW.value)
const baseline = computed(() => props.height - TICK_ROW)
const plotH = computed(() => baseline.value - TOP.value)

// Nice ticks: about 5 steps that cover the data and the target.
const ticks = computed(() => {
  const top = Math.max(...props.points.map((p) => drawn(p.empty ? 0 : p.value)), lastTarget.value ?? 0)
  const raw = top / 5
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const n = Math.ceil(top / step)
  return Array.from({ length: n + 1 }, (_, i) => i * step)
})
// With gridValues the axis ends at the largest grid value or the tallest bar, whichever is higher.
const yMax = computed(() =>
  props.gridValues?.length
    ? Math.max(...props.gridValues, ...props.points.map((p) => drawn(p.empty ? 0 : p.value)))
    : ticks.value[ticks.value.length - 1],
)
// Label every other step (for example 100, 300, 500) so the axis stays quiet.
const labeledTicks = computed(() => props.gridValues ?? ticks.value.filter((_, i) => i % 2 === 1))
// Label center follows the target line but stays inside the plot (edge cases: target near 0 or the top).
const labelY = computed(() =>
  lastTarget.value == null ? 0 : Math.min(Math.max(y(lastTarget.value), TOP.value), baseline.value - 24),
)
const stripeId = `rz-stripes-${useId()}`

// Status icon for below-target values: 36 px, 4 px before the value (Figma "Hourly bar", Below target).
const ICON = 36
const ICON_GAP = 4
const iconPath = dangerousSvg.match(/ d="([^"]+)"/)?.[1] ?? ''
// Value label width, measured with the real font so the icon + value pair stays centered on the bar.
const fontsReady = ref(0)
onMounted(() => document.fonts?.ready.then(() => fontsReady.value++))
let ctx: CanvasRenderingContext2D | null = null
function textWidth(text: string) {
  void fontsReady.value
  ctx ??= document.createElement('canvas').getContext('2d')
  if (!ctx) return text.length * 19
  ctx.font = `600 32px ${getComputedStyle(document.documentElement).getPropertyValue('--rz-font-family-display') || 'sans-serif'}`
  return ctx.measureText(text).width
}
const y = (v: number) => baseline.value - (v / yMax.value) * plotH.value

const slot = computed(() => plotW.value / props.points.length)
// Bar width, radius, marks and hatching come from chartGeometry (shared by every bar chart).
const barW = computed(() => barWidth(slot.value))
const cx = (i: number) => plotX + i * slot.value + slot.value / 2


const bars = computed(() =>
  props.points.map((p, i) => {
    const current = i === props.currentIndex
    const future = props.currentIndex >= 0 && i > props.currentIndex
    const empty = !!p.empty
    const v = p.value
    const t = targetAt(i)
    const finished = !empty && !current && !future
    const below = finished && ((t != null && round1(v) < round1(t)) || !!p.stopped)
    const x = cx(i) - barW.value / 2
    const icon = below && (props.iconIndexes ? props.iconIndexes.includes(i) : true)
    return {
      i,
      current,
      future,
      empty,
      below,
      value: fmt(v),
      tick: current ? 'Now' : formatHour(p.hour),
      icon,
      // Center of the value text: shifted right by half the icon when the icon is shown.
      valueX: icon ? cx(i) + (ICON + ICON_GAP) / 2 : cx(i),
      iconX: icon ? cx(i) - (ICON + ICON_GAP + textWidth(fmt(v))) / 2 : 0,
      d: vBarPath(x, y(drawn(v)), barW.value, baseline.value),
      top: y(drawn(v)),
      plate: empty ? null : plateFor(i, v, icon),
    }
  }),
)

// Target line: one flat line for `target`, or a step line over the slots for `targets`. The step moves
// at the slot edge, and the line breaks at an hour with no target.
const targetPath = computed(() => {
  if (props.targets) {
    let d = ''
    let prev: number | null = null
    props.targets.forEach((t, i) => {
      if (t == null) {
        prev = null
        return
      }
      const x0 = plotX + i * slot.value
      d += prev == null ? `M${x0} ${y(t)}` : prev === t ? '' : `V${y(t)}`
      d += `H${x0 + slot.value}`
      prev = t
    })
    return d
  }
  return props.target == null ? '' : `M${plotX} ${y(props.target)}H${plotX + plotW.value}`
})

// A surface-colored plate behind a value label, only when the target line crosses the label's box.
// The text halo alone lets the dashes show between glyphs.
const PLATE_PAD = 8
function plateFor(i: number, value: number, below: boolean) {
  const t = targetAt(i)
  if (t == null || i === -1) return null
  const top = y(drawn(value)) - VALUE_GAP - VALUE_ROW
  const bottom = y(drawn(value)) - VALUE_GAP
  const ty = y(t)
  if (ty < top - PLATE_PAD || ty > bottom + PLATE_PAD) return null
  const w = textWidth(fmt(value)) + (below ? ICON + ICON_GAP : 0)
  return { x: cx(i) - w / 2 - PLATE_PAD, y: top - PLATE_PAD / 2, w: w + PLATE_PAD * 2, h: VALUE_ROW + PLATE_PAD }
}
</script>

<template>
  <svg
    class="rz-bar-chart"
    :width="props.width"
    :height="props.height"
    :viewBox="`0 0 ${props.width} ${props.height}`"
    role="img"
  >
    <defs>
      <!-- In-progress fill: translucent data color with diagonal stripes -->
      <pattern :id="stripeId" patternUnits="userSpaceOnUse" :width="HATCH_PERIOD" :height="HATCH_PERIOD" patternTransform="rotate(45)">
        <rect :width="HATCH_PERIOD" :height="HATCH_PERIOD" :fill="`color-mix(in srgb, var(--rz-color-data-neutral) ${HATCH_TINT}%, transparent)`" />
        <rect :width="HATCH_STRIPE" :height="HATCH_PERIOD" fill="var(--rz-color-data-neutral)" />
      </pattern>
    </defs>

    <!-- Grid and y-axis -->
    <line :x1="plotX" :x2="plotX + plotW" :y1="baseline" :y2="baseline" stroke="var(--rz-color-data-axis)" :stroke-width="AXIS_STROKE" />
    <g v-for="t in labeledTicks" :key="t">
      <line
        :x1="plotX"
        :x2="plotX + plotW"
        :y1="y(t)"
        :y2="y(t)"
        stroke="var(--rz-color-data-axis)"
        :stroke-width="AXIS_STROKE"
      />
      <text :x="plotX - 20" :y="y(t)" text-anchor="end" class="axis">{{ (props.tickFormat ?? fmt)(t) }}</text>
    </g>

    <!-- Bars -->
    <g v-for="b in bars" :key="b.i">
      <template v-if="!b.future && !b.empty">
        <path
          v-if="!b.current"
          :d="b.d"
          :fill="b.below ? 'var(--rz-color-status-negative-content)' : 'var(--rz-color-data-neutral)'"
        />
        <path v-else :d="b.d" :fill="`url(#${stripeId})`" />
      </template>
      <text :x="cx(b.i)" :y="baseline + TICK_CENTER" text-anchor="middle" class="tick" :class="{ now: b.current, future: b.future && fadeFutureTicks }">
        {{ b.tick }}
      </text>
    </g>

    <!-- Target line -->
    <path
      v-if="targetPath"
      :d="targetPath"
      fill="none"
      stroke="var(--rz-color-text-secondary)"
      :stroke-width="TARGET_STROKE"
      :stroke-dasharray="TARGET_DASH"
    />
    <g v-if="lastTarget != null" class="target-label">
      <text :x="plotX + plotW + LABEL_GAP" :y="labelY - 15" class="target-caption">Target</text>
      <text :x="plotX + plotW + LABEL_GAP" :y="labelY + 19" class="target-value">{{ fmt(lastTarget!) }}</text>
    </g>

    <!-- Value labels, on top of everything with a surface-colored halo -->
    <g v-for="b in bars" :key="'v' + b.i">
      <rect
        v-if="b.plate && !b.future"
        :x="b.plate.x"
        :y="b.plate.y"
        :width="b.plate.w"
        :height="b.plate.h"
        rx="8"
        fill="var(--rz-color-surface-default)"
      />
      <svg
        v-if="b.icon"
        :x="b.iconX"
        :y="b.top - VALUE_GAP - VALUE_ROW"
        :width="ICON"
        :height="ICON"
        viewBox="0 -960 960 960"
        class="value-icon"
        aria-hidden="true"
      >
        <path :d="iconPath" />
      </svg>
      <text
        v-if="!b.future && !b.empty"
        :x="b.valueX"
        :y="b.top - VALUE_GAP - VALUE_ROW / 2"
        text-anchor="middle"
        class="value"
        :class="{ negative: b.below, current: b.current }"
      >{{ b.value }}</text>
    </g>
  </svg>
</template>

<style scoped>
.rz-bar-chart {
  display: block;
  overflow: visible;
  font-family: var(--rz-font-family-text);
}
/* Text roles: axis, ticks and target caption are read (Inter); values are looked at (Geist). */
.axis,
.tick,
.target-caption {
  font: var(--rz-tv-type-body);
  fill: var(--rz-color-text-secondary);
}
.axis {
  dominant-baseline: central;
}
.tick {
  dominant-baseline: central;
}
.tick.future {
  opacity: 0.4;
}
.tick.now {
  font: var(--rz-tv-type-body-strong);
  fill: var(--rz-color-text-primary);
}
.target-caption,
.target-value {
  dominant-baseline: central;
}
.target-value {
  font: var(--rz-tv-type-chart-target-value);
  fill: var(--rz-color-text-primary);
}
.value {
  font: var(--rz-tv-type-chart-value);
  dominant-baseline: central;
  /* On-target and in-progress values stay quiet; below-target values get the negative color and icon. */
  fill: var(--rz-color-text-secondary);
  paint-order: stroke;
  stroke: var(--rz-color-surface-default);
  stroke-width: 10px;
  stroke-linejoin: round;
}
.value.negative {
  fill: var(--rz-color-status-negative-content);
}
.value-icon {
  fill: var(--rz-color-status-negative-content);
  overflow: visible;
}
</style>
