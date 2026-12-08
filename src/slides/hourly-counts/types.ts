import type { HourPoint } from '../../components/data-viz/HourlyBarChart.vue'

export interface HourlyCountsData {
  location: string
  /** Location unit name; the card title uses the plural. */
  unit: { singular: string; plural: string }
  /** Every slot of the shift, in order (at least 8). Slots after the current hour are empty. Hours with no scheduled time are `empty`. */
  hourly: HourPoint[]
  /** Count target per hour, aligned with `hourly`. It changes with planned stops and a partial first or current hour. `null` breaks the line. */
  targets: (number | null)[]
  /** Index of the hour in progress. Finished hours come before it. */
  currentHourIndex: number
}
