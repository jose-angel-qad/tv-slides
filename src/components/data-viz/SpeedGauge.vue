<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { formatCount } from '../../utils/format'
import { useElementSize } from '../../utils/useElementSize'
import { STATUS_FILL_COLOR, STATUS_ON_FILL_COLOR, STATUS_CONTENT_COLOR, type FillStatus } from '../status/status'

// Inventory: "Speed gauge" (Data viz). One rate against a pace mark, the dial of Run speed's hero.
// It draws the dial only: the number and its unit live next to it (KPI tile, visual slot).
// Look, close to speedtest.net, all from the status tokens of the state (no colors of its own):
// - Semicircle. The dial needs r of height and 2r of width, so in a short, wide zone it gets about
//   twice the radius a near-full dial would. 32 px thick, square ends (butt caps), on a data/axis track.
// - Fill from min to the value: a gradient along the arc. Dark: a darker shade of the status color
//   (fill mixed with on-fill, 42%) to status/{status}/fill at the value end. Light: the pale fill is
//   the start and the deeper status content color is the end, so the progress reads on a light surface.
// - Inner glow: the status color at 25% on the arc's inner edge, fading to fully transparent of the SAME
//   color by 60% of the radius (stop-color plus stop-opacity, never a mix with `transparent`, which fades
//   through grey), drawn inside the arc only over the filled angle. Its edge along the value angle is
//   blurred (10 px), a soft fade instead of a hard wedge line. It fades out toward the baseline, so it has no flat bottom edge. Light: the fill color at 45%,
//   soft light instead of shadow.
// - Needle: a long, wide wedge like speedtest's: a broad tail that fades to nothing near the center,
//   tapering to a 12 px tip at 88% of the inner radius, clipped at the baseline so the tail never hangs
//   below it. No hub. Neutral, not tinted by the status: text/primary from 0% alpha at the tail to a bright
//   tip (Dark: a light wedge; Light: a dark wedge). The status color stays on the arc, the glow and the notch.
// - Scale: min and max under the arc ends (centered on the ring) and one value above the middle of the arc,
//   all outside the ring in body text/secondary, so the long needle can never touch a number at any value.
//   The middle value is the midpoint rounded to two significant digits, placed at its own position
//   ("65" of 130, "160K" of 325K); 10,000 and up is abbreviated ("240K").
// - Pace mark: a 6 px notch across the arc, with no text (the slide states the pace next to the value,
//   and a glyph of the same notch shape ties the two). Red below pace, on-fill color otherwise.
// The scale is fixed per run: a value over max fills the arc.
// Fixed geometry (documented, not tokens): arc 32, mark 6, needle 34 to 12 wide from 15% to 88% of the inner radius,
// glow blur 10, labels one line (34 px) high: 12 px above the arc (middle) and 8 px under the arc ends.
// Motion: the arc and needle ease to a new value over the value duration (the slide duration when
// they first appear). With reduced motion (duration 0) they start in their final state.
const props = withDefaults(
  defineProps<{
    value: number
    max: number
    min?: number
    marker: number
    status: FillStatus
    /** Accessible name, for example "Speed 97.5 per minute, pace 74". */
    label: string
  }>(),
  { min: 0 },
)

const ARC = 32
const MARK = 6
const NEEDLE_TAIL_W = 34
const NEEDLE_TIP_W = 12
const GLOW_BLUR = 10 // soft angular fade of the glow edge
const NEEDLE_FROM = 0.15 // of the inner radius
const NEEDLE_TO = 0.88
const LABEL_H = 34 // one body line
const LABEL_GAP = 12 // middle label above the arc
const BASE_FADE = 56 // the glow fades out over this height above the baseline
const TOP_ROOM = LABEL_H + LABEL_GAP // the middle value above the arc
const BOTTOM_ROOM = 8 + LABEL_H // the end values under the arc ends
const SIDE_ROOM = 24 // half of a wide end value ("325K") hangs past the ring

const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
const root = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(root)

const frac = (v: number) => Math.max(0, Math.min(1, (v - props.min) / (props.max - props.min || 1)))

// Eased display fraction for the arc and needle.
const shown = ref(frac(props.value))
let raf = 0
function motionMs(token: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(token).trim()
  return v.endsWith('ms') ? parseFloat(v) : 0
}
function tweenTo(target: number, ms: number) {
  cancelAnimationFrame(raf)
  const from = shown.value
  if (!ms || from === target) {
    shown.value = target
    return
  }
  const t0 = performance.now()
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / ms)
    const eased = 1 - Math.pow(1 - p, 3)
    shown.value = from + (target - from) * eased
    if (p < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
// Entrance: from min to the value. With reduced motion it starts in its final state.
shown.value = motionMs('--rz-motion-duration-slide') ? 0 : frac(props.value)
onMounted(() => tweenTo(frac(props.value), motionMs('--rz-motion-duration-slide')))
watch(() => [props.value, props.min, props.max], () => tweenTo(frac(props.value), motionMs('--rz-motion-duration-value')))
onBeforeUnmount(() => cancelAnimationFrame(raf))

const geo = computed(() => {
  const w = width.value
  const h = height.value
  const outer = Math.max(0, Math.min(w / 2 - SIDE_ROOM, h - TOP_ROOM - BOTTOM_ROOM))
  return { w, h, cx: w / 2, cy: TOP_ROOM + outer, outer, r: outer - ARC / 2, inner: outer - ARC }
})

// Point at radius `rad` (default the arc centerline) for a fraction of the scale.
const at = (f: number, rad = geo.value.r) => {
  const a = Math.PI * f
  return { x: geo.value.cx - rad * Math.cos(a), y: geo.value.cy - rad * Math.sin(a) }
}
const arcPath = (f: number) => {
  const { r } = geo.value
  const s = at(0)
  const e = at(f)
  return `M ${s.x} ${s.y} A ${r} ${r} 0 0 1 ${e.x} ${e.y}` // never past 180 degrees: no large arc
}
const trackPath = computed(() => arcPath(1))
const hasFill = computed(() => shown.value > 0.002)
const fillPath = computed(() => arcPath(shown.value))
const fillTip = computed(() => at(shown.value))

// Inner glow: the sector inside the arc over the filled angle. Its edge is the radius at the value.
const glowPath = computed(() => {
  const { cx, cy, inner } = geo.value
  const a = at(0, inner)
  const b = at(shown.value, inner)
  return `M ${cx} ${cy} L ${a.x} ${a.y} A ${inner} ${inner} 0 0 1 ${b.x} ${b.y} Z`
})

// Needle: a long wedge along the value's radius, fat at the pivot, thin at the inner edge.
const needle = computed(() => {
  const { cx, cy, inner } = geo.value
  const a = Math.PI * shown.value
  const d = { x: -Math.cos(a), y: -Math.sin(a) }
  const p = { x: Math.sin(a), y: -Math.cos(a) }
  const r0 = inner * NEEDLE_FROM
  const r1 = inner * NEEDLE_TO
  const pt = (rad: number, w: number, sign: number) => `${cx + d.x * rad + p.x * w * sign},${cy + d.y * rad + p.y * w * sign}`
  return {
    points: [pt(r0, NEEDLE_TAIL_W / 2, 1), pt(r1, NEEDLE_TIP_W / 2, 1), pt(r1, NEEDLE_TIP_W / 2, -1), pt(r0, NEEDLE_TAIL_W / 2, -1)].join(' '),
    x1: cx + d.x * r0,
    y1: cy + d.y * r0,
    x2: cx + d.x * r1,
    y2: cy + d.y * r1,
  }
})

const markF = computed(() => frac(props.marker))
const mark = computed(() => {
  const a = at(markF.value, geo.value.outer)
  const b = at(markF.value, geo.value.inner)
  return { x1: a.x, y1: a.y, x2: b.x, y2: b.y }
})
const belowPace = computed(() => props.value < props.marker)
const markColor = computed(() =>
  belowPace.value ? STATUS_CONTENT_COLOR.negative : STATUS_ON_FILL_COLOR[props.status],
)

// Compact numbers from 10,000 ("240K"); whole numbers below.
const tickText = (n: number) => (Math.abs(n) >= 10_000 ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n) : formatCount(n))
// Middle value: the midpoint rounded to two significant digits, placed at its own position.
const midValue = computed(() => {
  const mid = (props.min + props.max) / 2
  if (!mid) return mid
  const mag = Math.pow(10, Math.floor(Math.log10(Math.abs(mid))) - 1)
  return Math.round(mid / mag) * mag
})
const midStyle = computed(() => {
  const p = at(frac(midValue.value), geo.value.outer + LABEL_GAP + LABEL_H / 2)
  return { left: `${p.x}px`, top: `${p.y}px`, transform: 'translate(-50%, -50%)' }
})
const minStyle = computed(() => ({ left: `${geo.value.cx - geo.value.r}px`, top: `${geo.value.cy + 8}px`, transform: 'translateX(-50%)' }))
const maxStyle = computed(() => ({ left: `${geo.value.cx + geo.value.r}px`, top: `${geo.value.cy + 8}px`, transform: 'translateX(-50%)' }))

const fillVar = computed(() => STATUS_FILL_COLOR[props.status])
const onFillVar = computed(() => STATUS_ON_FILL_COLOR[props.status])
const ids = { fill: `rz-gauge-fill-${uid}`, glow: `rz-gauge-glow-${uid}`, needle: `rz-gauge-needle-${uid}`, fade: `rz-gauge-fade-${uid}`, mask: `rz-gauge-mask-${uid}`, clip: `rz-gauge-clip-${uid}`, blur: `rz-gauge-blur-${uid}` }
const contentVar = computed(() => STATUS_CONTENT_COLOR[props.status])
</script>

<template>
  <div ref="root" class="rz-speed-gauge" role="img" :aria-label="props.label" :style="{ '--gauge-fill': fillVar, '--gauge-on-fill': onFillVar, '--gauge-content': contentVar }">
    <svg v-if="width && height" class="svg" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" aria-hidden="true">
      <defs>
        <!-- Along the arc: Dark, a darker shade (fill mixed with on-fill) to the fill; Light, the fill to the content color. -->
        <linearGradient :id="ids.fill" gradientUnits="userSpaceOnUse" :x1="geo.cx - geo.r" y1="0" :x2="Math.max(fillTip.x, geo.cx - geo.r + 1)" y2="0">
          <stop offset="0" class="fill-a" />
          <stop offset="1" class="fill-b" />
        </linearGradient>
        <!-- Inner glow: the arc's inner edge at 25%, transparent by 60% of the radius. -->
        <radialGradient :id="ids.glow" gradientUnits="userSpaceOnUse" :cx="geo.cx" :cy="geo.cy" :r="Math.max(geo.inner, 1)">
          <stop offset="0.6" class="glow-a" />
          <stop offset="1" class="glow-c" />
        </radialGradient>
        <!-- Fades the glow out toward the baseline: no flat bottom edge. #fff and #000 are mask luminance (shows / hides), not colors. -->
        <linearGradient :id="ids.fade" gradientUnits="userSpaceOnUse" x1="0" :y1="geo.cy - BASE_FADE" x2="0" :y2="geo.cy">
          <stop offset="0" stop-color="#fff" />
          <stop offset="1" stop-color="#000" />
        </linearGradient>
        <clipPath :id="ids.clip"><rect x="0" y="0" :width="geo.w" :height="geo.cy" /></clipPath>
        <filter :id="ids.blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur :stdDeviation="GLOW_BLUR" /></filter>
        <mask :id="ids.mask" maskUnits="userSpaceOnUse" x="0" y="0" :width="geo.w" :height="geo.h">
          <rect x="0" y="0" :width="geo.w" :height="geo.cy - BASE_FADE" fill="#fff" />
          <rect x="0" :y="geo.cy - BASE_FADE" :width="geo.w" :height="BASE_FADE" :fill="`url(#${ids.fade})`" />
        </mask>
        <linearGradient :id="ids.needle" gradientUnits="userSpaceOnUse" :x1="needle.x1" :y1="needle.y1" :x2="needle.x2" :y2="needle.y2">
          <stop offset="0" class="needle-a" />
          <stop offset="1" class="needle-b" />
        </linearGradient>
      </defs>
      <path class="track" :d="trackPath" :stroke-width="ARC" stroke-linecap="butt" fill="none" />
      <g :mask="`url(#${ids.mask})`"><path v-if="hasFill" :d="glowPath" :fill="`url(#${ids.glow})`" :filter="`url(#${ids.blur})`" /></g>
      <path v-if="hasFill" :d="fillPath" :stroke="`url(#${ids.fill})`" :stroke-width="ARC" stroke-linecap="butt" fill="none" />
      <line :x1="mark.x1" :y1="mark.y1" :x2="mark.x2" :y2="mark.y2" :stroke="markColor" :stroke-width="MARK" />
      <polygon :points="needle.points" :fill="`url(#${ids.needle})`" :clip-path="`url(#${ids.clip})`" />
    </svg>
    <template v-if="width && height">
      <span class="tick" :style="minStyle">{{ tickText(props.min) }}</span>
      <span class="tick" :style="midStyle">{{ tickText(midValue) }}</span>
      <span class="tick" :style="maxStyle">{{ tickText(props.max) }}</span>
    </template>
  </div>
</template>

<style scoped>
.rz-speed-gauge {
  position: relative;
  flex: 1;
  min-height: 0;
  min-width: 0;
  --glow-color: var(--gauge-fill);
  --glow-alpha: 0.25;
  --arc-from: color-mix(in srgb, var(--gauge-fill) 58%, var(--gauge-on-fill));
  --arc-to: var(--gauge-fill);
  --needle-tint: var(--rz-color-text-primary);
  --needle-alpha: 0.9;
}
/* Light: the pale fill is the start and the deeper content color the end; the glow is a soft tint of the fill. */
:global([data-theme='light'] .rz-speed-gauge) {
  --glow-alpha: 0.45;
  --arc-from: color-mix(in srgb, var(--gauge-fill) 70%, var(--gauge-content));
  --arc-to: var(--gauge-content);
}
.fill-a {
  stop-color: var(--arc-from);
}
.fill-b {
  stop-color: var(--arc-to);
}
.svg {
  position: absolute;
  inset: 0;
  overflow: visible;
}
.track {
  stroke: var(--rz-color-data-axis);
}
.glow-a,
.glow-c {
  stop-color: var(--glow-color);
}
.glow-a {
  stop-opacity: 0;
}
.glow-c {
  stop-opacity: var(--glow-alpha);
}
.needle-a,
.needle-b {
  stop-color: var(--needle-tint);
}
.needle-a {
  stop-opacity: 0;
}
.needle-b {
  stop-opacity: var(--needle-alpha);
}
.tick {
  position: absolute;
  z-index: 1;
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
</style>
