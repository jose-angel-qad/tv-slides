// Shared bar chart geometry. Every bar chart (Hourly bar chart, Mini hourly bars, Bar list, Step flow
// chart and any new one) takes its widths, gaps, radii and marks from here, so the charts read as
// one system. A chart that needs a different value writes the reason next to it.
//
// Vertical bars
// - A bar fills a fixed share of its slot: bar 62%, gap 38%. Never set gaps by hand.
// - The bar stops growing at 104 px, so a chart with few hours (a shift that just started) does not
//   turn into blocks; past that width the gap grows instead. Run throughput's approved chart uses it.
// - Gap floor: at least 8 px between bars at any size. If the floor cannot be met, the chart has too
//   many bars for its width: give it more width or fewer bars, do not squeeze.
// - Corner radius scales with the bar: min(10, bar width x 0.15), top corners only.
//
// Horizontal bars (Bar list)
// - Same thickness and gap in every list. Thickness never depends on the number of rows.
// - Corner radius: min(10, thickness x 0.15), end corners only.
//
// Marks shared by every chart
// - Data colors: data/neutral; status/negative/content only below target.
// - Axis and gridlines: data/axis, 2 px.
// - Target line: text/secondary, 3 px, dashed 12 / 8, at every size.
// - Cycle bars: one dashed target line (the shared one), soft band tints and cycleScaleMax below.
// - In-progress hatching: data/neutral stripes 6 px wide every 16 px at 45 degrees over the data
//   color at 22%.
// - Value labels: chart-value role with a surface halo (Hourly bar chart).

export const BAR_SHARE = 0.62
export const BAR_MAX = 104
export const GAP_FLOOR = 8
export const RADIUS_MAX = 10
export const RADIUS_SHARE = 0.15

export const AXIS_STROKE = 2
export const TARGET_STROKE = 3
export const TARGET_DASH = '12 8'

export const HATCH_PERIOD = 16
export const HATCH_STRIPE = 6
export const HATCH_TINT = 22

/** Horizontal bars (Bar list): thickness and the gap between rows. */
export const HBAR_THICKNESS = 32
export const HBAR_GAP = 24

/** Bar width for a slot (the slot is the plot width divided by the number of bars). */
export function barWidth(slot: number): number {
  return Math.min(BAR_MAX, slot * BAR_SHARE)
}

/** Corner radius for a bar of this width (vertical) or thickness (horizontal). */
export function barRadius(size: number): number {
  return Math.min(RADIUS_MAX, size * RADIUS_SHARE)
}

/** Gap between two bars in a slot. */
export function barGap(slot: number): number {
  return slot - barWidth(slot)
}

/** True when the chart meets the 8 px gap floor at this slot width. */
export function meetsGapFloor(slot: number): boolean {
  return barGap(slot) >= GAP_FLOOR
}

/** Smallest plot width that keeps the gap floor for n bars. */
export function minPlotWidth(n: number): number {
  return Math.ceil((n * GAP_FLOOR) / (1 - BAR_SHARE))
}

/** Path for a vertical bar with rounded top corners. */
export function vBarPath(x: number, top: number, w: number, bottom: number): string {
  const r = Math.min(barRadius(w), (bottom - top) / 2, w / 2)
  return `M${x},${bottom}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${bottom}Z`
}

/** CSS background for in-progress hatching on HTML bars (same stripes as the SVG pattern). */
export function hatchCss(color: string): string {
  return `repeating-linear-gradient(-45deg, ${color} 0 ${HATCH_STRIPE}px, color-mix(in srgb, ${color} ${HATCH_TINT}%, transparent) ${HATCH_STRIPE}px ${HATCH_PERIOD}px)`
}
export const HATCH_CSS = hatchCss('var(--rz-color-data-neutral)')

// Cycles (Cycle bars): one bar per asset against one dashed target line T, an overrun zone [T, T + grace] and a
// past-grace zone after it. The zones use the approved soft status band tints of the Line chart (softBands:
// warning 14%, negative 9%), over the surface; if amber reads beige in Light, the other approved value is 22%.
export const BAND_WARNING_SOFT = 14
export const BAND_NEGATIVE_SOFT = 9
/** Scale end as a multiple of T + grace (x 1.25): the last fifth of the track is room for a bar a little past the grace period. */
export const CYCLE_SCALE_HEADROOM = 1.25
/** Room right of the track for the end label of a bar that clamps at the track end. */
export const CYCLE_LABEL_GUTTER = 112

/** Shared scale of a Cycles run: 0 to (T + grace) x 1.25 (the longest bar when there is no target). */
export function cycleScaleMax(target?: number | null, grace = 0, values: number[] = []): number {
  const base = target ? target + grace : Math.max(...values, 1)
  return base * CYCLE_SCALE_HEADROOM
}

/**
 * Even gridlines for a value axis: about three nice steps up to `top` (for example 500, 1,000,
 * 1,500). Pass it as the Hourly bar chart's gridValues; the chart's own fallback labels every other
 * step, which reads uneven (500, 1,500). Run throughput keeps the fallback as approved.
 */
export function evenGrid(top: number, steps = 3): number[] {
  const t = Math.max(top, 1)
  const raw = t / steps
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((v) => v >= raw) ?? raw
  return Array.from({ length: Math.ceil(t / step) }, (_, i) => Number(((i + 1) * step).toFixed(6)))
}
