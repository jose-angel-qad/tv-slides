<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import StatusIcon from '../status/StatusIcon.vue'
import { formatCount } from '../../utils/format'
import { useElementSize } from '../../utils/useElementSize'
import { AXIS_STROKE, TARGET_STROKE, evenGrid, vBarPath } from './chartGeometry'
import { sortSteps, stationMarker, wipState, type LineBalanceStep } from './stepFlow'
export type { LineBalanceStep } from './stepFlow'

// Inventory: "Step flow chart" (Data viz). Where work piles up between stations (Line balance).
// Stations in process order, left to right. The WIP cards are the hero: fixed-size cards between every pair of
// adjacent stations, on one continuous connector (right edge of one bar to left edge of the next, behind the
// card, one arrowhead) at the vertical middle of the plot, the same height for every card. Each station has a
// bar (steps completed this shift, from zero, data/neutral; the bottleneck station's bar is status/negative/content)
// with its value above and its name below the baseline. Two faint gridlines with their number on the left run
// behind bars and cards; the baseline stays.
// Card: "WIP" small label, the WIP number large, and for High / Low a second line with the status icon and word.
// Alert states come from wipState (inclusive, High first): High = negative octagon + "High", Low = warning
// triangle + "Low", on a tinted gradient of their status. Neutral = the KPI surface gradient with a border.
// All cards have elevation/card and one shared size.
// Bottleneck (stationMarker): the station(s) receiving the largest WIP, only when that WIP is High, get a
// negative bar. No badge.
// Props: steps, lowerWipWarning, upperWipWarning (thresholds optional, null = not configured).
const props = defineProps<{ steps: LineBalanceStep[]; lowerWipWarning?: number | null; upperWipWarning?: number | null }>()

// Fixed geometry (4 px scale, documented in the Line Balance plan, round 2):
const VALUE_GAP = 8 // bar top to its value
const VALUE_H = 34 // chart-target-value line height
const VALUE_ZONE = 48 // room above the tallest bar for its value: 8 + 34, rounded up
const NAME_GAP = 12 // baseline to the station names
const NAME_H = 70 // 2 name lines x 34 + 2
const STATION_COL = 240 // station column; names wrap inside STATION_COL - 16
const BAR_W = 64 // one narrow bar for every station count up to 6; the gap holds the WIP card (stated exception to the 62% slot rule)
const NODE_MIN_W = 176
const NODE_H = 148 // border 2 + padding 12 + "WIP" 34 + number 48 + status line 36 + padding 12 + border 2, rounded to 4 px
const ARROW = 16 // arrowhead length and height
const LINK_GAP = 16 // clear space between a bar edge and the connector or arrowhead, at both ends
const AXIS_GUTTER = 64 // left of the gridlines: their numbers (body role), clear of the first bar (edge at 88)
const GRID_STEPS = 2 // two gridlines

const plotEl = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(plotEl)

const sorted = computed(() => sortSteps(props.steps))
const n = computed(() => sorted.value.length)
const col = computed(() => Math.min(STATION_COL, width.value / Math.max(n.value, 1)))
const pitch = computed(() => (n.value > 1 ? (width.value - col.value) / (n.value - 1) : 0))
const barW = BAR_W
const baseY = computed(() => Math.max(height.value - NAME_H - NAME_GAP - AXIS_STROKE / 2, 1))
// Cards and connectors sit at the vertical middle of the plot (baseline to top), one shared y.
const laneY = computed(() => baseY.value / 2)
// The top gridline is the scale end; the tallest bar reaches it and keeps VALUE_ZONE above for its value.
const gridH = computed(() => Math.max(baseY.value - VALUE_ZONE, 1))
const grid = computed(() => evenGrid(Math.max(...sorted.value.map((s) => s.stepsCompleted), 1), GRID_STEPS))
const gridMax = computed(() => grid.value[grid.value.length - 1])
const gridLines = computed(() => grid.value.map((v) => ({ v, y: baseY.value - (v / gridMax.value) * gridH.value })))
const marker = computed(() => stationMarker(sorted.value, props.upperWipWarning))

const stations = computed(() =>
  sorted.value.map((s, i) => {
    const cx = n.value > 1 ? col.value / 2 + i * pitch.value : width.value / 2
    const top = baseY.value - (s.stepsCompleted / gridMax.value) * gridH.value
    return {
      id: s.id,
      name: s.name,
      value: s.stepsCompleted,
      cx,
      top,
      d: s.stepsCompleted > 0 ? vBarPath(cx - barW / 2, top, barW, baseY.value) : '',
      bottleneck: !!marker.value?.ids.includes(s.id),
    }
  }),
)

const links = computed(() =>
  stations.value.slice(1).map((st, i) => {
    const from = stations.value[i]
    const wip = sorted.value[i + 1].incomingWip
    const x1 = from.cx + barW / 2 + LINK_GAP
    const x2 = st.cx - barW / 2 - LINK_GAP
    return {
      id: st.id,
      x1,
      x2,
      mid: (from.cx + st.cx) / 2,
      wip,
      state: wip == null ? null : wipState(wip, props.lowerWipWarning, props.upperWipWarning),
    }
  }),
)

// All nodes share one width: 176 min, and if a value or a language needs more, every node grows together.
const nodeW = ref(NODE_MIN_W)
const innerEls = ref<HTMLElement[]>([])
const measure = () => {
  const widest = innerEls.value.reduce((m, el) => Math.max(m, el.offsetWidth), 0)
  nodeW.value = Math.max(NODE_MIN_W, widest + 2 * 18) // padding 16 + border 2 each side
}
onMounted(() => {
  measure()
  document.fonts?.ready.then(measure)
})
watch(() => props.steps, () => nextTick(measure), { deep: true })
watch(innerEls, () => nextTick(measure))
</script>

<template>
  <div ref="plotEl" class="rz-step-flow">
    <template v-if="width && height && stations.length">
      <svg class="plot" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" aria-hidden="true">
        <g v-for="g in gridLines" :key="'g' + g.v">
          <line :x1="AXIS_GUTTER" :x2="width" :y1="g.y" :y2="g.y" class="grid" />
          <text :x="AXIS_GUTTER - 16" :y="g.y" text-anchor="end" class="axis">{{ formatCount(g.v) }}</text>
        </g>
        <path v-for="s in stations" :key="'b' + s.id" :d="s.d" class="bar" :class="{ bottleneck: s.bottleneck }" />
        <line :x1="0" :x2="width" :y1="baseY" :y2="baseY" stroke="var(--rz-color-data-axis)" :stroke-width="AXIS_STROKE" />
        <g v-for="l in links" :key="'l' + l.id" fill="var(--rz-color-text-secondary)">
          <line :x1="l.x1" :x2="l.x2 - ARROW" :y1="laneY" :y2="laneY" stroke="var(--rz-color-text-secondary)" :stroke-width="TARGET_STROKE" />
          <path :d="`M${l.x2},${laneY}L${l.x2 - ARROW},${laneY - ARROW / 2}V${laneY + ARROW / 2}Z`" />
        </g>
      </svg>

      <div v-for="s in stations" :key="'v' + s.id" class="value" :style="{ left: `${s.cx}px`, top: `${s.top - VALUE_GAP}px` }">
        {{ formatCount(s.value) }}
      </div>
      <template v-for="l in links" :key="'n' + l.id">
        <div v-if="l.wip != null && l.state" class="node" :class="l.state" :style="{ left: `${l.mid}px`, top: `${laneY}px`, width: `${nodeW}px`, height: `${NODE_H}px` }">
          <div ref="innerEls" class="inner">
            <span class="label">WIP</span>
            <span class="wip">{{ formatCount(l.wip) }}</span>
            <span v-if="l.state !== 'neutral'" class="alert">
              <StatusIcon :status="l.state === 'high' ? 'negative' : 'warning'" :size="28" />
              {{ l.state === 'high' ? 'High' : 'Low' }}
            </span>
          </div>
        </div>
      </template>

      <div
        v-for="s in stations"
        :key="'s' + s.id"
        class="name"
        :style="{ left: `${s.cx}px`, top: `${baseY + AXIS_STROKE / 2 + NAME_GAP}px`, width: `${col - 16}px`, height: `${NAME_H}px` }"
      >
        {{ s.name }}
      </div>
    </template>
  </div>
</template>

<style scoped>
.rz-step-flow {
  position: relative;
  flex: 1;
  min-height: 0;
}
.plot {
  position: absolute;
  inset: 0;
  display: block;
}
.bar {
  fill: var(--rz-color-data-neutral);
}
.bar.bottleneck {
  fill: var(--rz-color-status-negative-content);
}
.grid {
  /* Much quieter than the baseline: 1 px at 50% of data/axis. */
  stroke: var(--rz-color-data-axis);
  stroke-width: 1px;
  stroke-opacity: 0.5;
}
.axis {
  font: var(--rz-tv-type-body);
  fill: var(--rz-color-text-secondary);
  dominant-baseline: central;
}
.value {
  position: absolute;
  transform: translate(-50%, -100%);
  /* Surface behind the digits, so a gridline never runs through them. */
  padding: 0 var(--rz-spacing-3xs);
  border-radius: var(--rz-radius-sm);
  background: var(--rz-color-surface-default);
  font: var(--rz-tv-type-chart-target-value);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
.node {
  --tone: transparent;
  --tone-border: var(--rz-color-border-subtle);
  position: absolute;
  transform: translate(-50%, -50%);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--rz-spacing-xs) var(--rz-spacing-sm);
  border: 2px solid var(--tone-border);
  border-radius: var(--rz-radius-md);
  /* KPI surface gradient (opaque, so the connector never shows through); alert states lay their tint over it. */
  background:
    linear-gradient(180deg, var(--tone) 0%, color-mix(in srgb, var(--tone) 55%, transparent) 100%),
    var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
.node.high {
  --tone: var(--rz-color-status-negative-subtle);
  --tone-border: color-mix(in srgb, var(--rz-color-status-negative-content) 55%, transparent);
}
.node.low {
  --tone: var(--rz-color-status-warning-subtle);
  --tone-border: color-mix(in srgb, var(--rz-color-status-warning-content) 55%, transparent);
}
.inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  white-space: nowrap;
}
.label {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.wip {
  font: var(--rz-tv-type-slide-title);
  color: var(--rz-color-text-primary);
}
.alert {
  display: inline-flex;
  align-items: center;
  gap: var(--rz-spacing-2xs);
  font: var(--rz-tv-type-status-line);
}
.node.high .alert {
  color: var(--rz-color-status-negative-content);
}
.node.low .alert {
  color: var(--rz-color-status-warning-content);
}
.name {
  position: absolute;
  transform: translateX(-50%);
  text-align: center;
  text-wrap: balance;
  overflow-wrap: break-word;
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
}
</style>
