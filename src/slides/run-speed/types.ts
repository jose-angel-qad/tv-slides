// Fields come from the product's Run Speed screen (see the plan in RunSpeed.vue).
// Rates are per minute. Counts can be decimal in the product; the slide rounds them.
export interface RunSpeedData {
  location: string
  sku: string
  product: string
  unit: { singular: string; plural: string }
  /** When the data was taken; decides whether "Started" shows a date. */
  asOf: Date
  startedAt: Date
  /** Units made so far. */
  produced: number
  plannedTotal: number
  /** Units ahead of pace (positive) or behind it (negative). From the product, not recomputed. */
  unitsAhead: number
  /** Current speed. */
  speed: number
  /** Pace rate: speed minus the product's "above pace" gap. Neither the planned nor the on schedule rate. */
  paceRate: number
  runAverage: number
  plannedRate: number
  /** Rate needed from now to the scheduled end. 0: the scheduled end has passed ("Schedule overrun"). Missing: no detail (run complete, or no schedule). */
  onScheduleRate?: number
  /** Missing in some product captures: the fact is hidden then. */
  unplannedDowntimeMinutes?: number
  /** Time left at the pace rate, in minutes. Missing when the product has no ETA. */
  etaMinutes?: number
}
