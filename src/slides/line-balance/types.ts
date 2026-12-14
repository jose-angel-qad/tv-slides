import type { LineBalanceStep } from '../../components/data-viz/stepFlow'

export type { LineBalanceStep }

export interface LineBalanceData {
  /** Shell header only (slideshow title). */
  location: string
  /** Steps of the location. The chart sorts them by sequenceOrder. */
  steps: LineBalanceStep[]
  /** WIP alert thresholds of the location. Both optional and inclusive: Low is wip <= lower, High is wip >= upper. */
  lowerWipWarning?: number | null
  upperWipWarning?: number | null
}
