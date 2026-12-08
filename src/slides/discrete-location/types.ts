import type { HourPoint } from '../../components/data-viz/HourlyBarChart.vue'

export interface DiscreteLocationData {
  location: string
  /** Plant clock shown in the shell header; the in-progress hour contains it. */
  now: Date
  /** Reporting unit of the location (one name for the slide). */
  unit: { singular: string; plural: string }
  /** Step units finished this shift. */
  finished: number
  /** Shift OEE in percent (one decimal, can exceed 100). */
  oee: number
  /** Location OEE target in percent. Unset is a real case (no pace verdict). */
  oeeTarget?: number
  /** Average cycle time per finished product, in seconds. */
  cycleSeconds: number
  /** Finished units per hour since shift start; 0 when nothing is finished. */
  unitsPerHour: number
  /** Rolled throughput yield, percent. No target. */
  quality: number
  /** Products with rework. No target. */
  reworked: number
  /** Units finished per hour slot. A finished hour with no output sets `stopped`. */
  hourly: HourPoint[]
  currentHourIndex: number
}
