import type { HourPoint } from '../../components/data-viz/HourlyBarChart.vue'

export interface UnitsManHourData {
  location: string
  unit: { singular: string; plural: string }
  /** Every slot of the shift, in order (at least 8). Slots after the current hour are empty. Hours with no crew entered are `empty`. */
  hourly: HourPoint[]
  /** Units per man hour target per hour, aligned with `hourly`. Moves with planned stops and crew changes. `null` breaks the line (no crew entered). */
  targets: (number | null)[]
  /** Index of the hour in progress. Finished hours come before it. */
  currentHourIndex: number
}
