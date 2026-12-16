import type { LinePoint } from '../../components/data-viz/LineChart.vue'

/** The product's enabled rules, highest priority first. */
export type XBarRule = 'above-ucl' | 'below-lcl' | 'nine-one-side' | 'six-trend' | 'two-of-three' | 'four-of-five'

export interface FailedRule {
  rule: XBarRule
  /** Side of the center line, or the trend direction (up = rising). */
  direction: 'up' | 'down'
}

export interface XBarRData {
  location: string
  /** Characteristic name with its tag, for example "Case weight [QA]". */
  characteristic: string
  /**
   * Control status of the latest saved sample (it can come from an earlier run's last sample).
   * `none`: the product has no stored variable.
   */
  state: 'in-control' | 'out-of-control' | 'none'
  /** Failed rules of the latest sample, highest priority first. Empty when in control. */
  failedRules: FailedRule[]
  /** Negative when a point is beyond UCL or LCL, warning when only pattern rules fail. */
  severity?: 'negative' | 'warning'
  /** Sample means, oldest first. Deleted samples are not included. */
  xbar: LinePoint[]
  /** Sample ranges, same samples and times as `xbar`. */
  range: LinePoint[]
  /** Current limits: the latest sample's values. USL and LSL are typed on the characteristic and may be missing. */
  limits: { ucl: number; center: number; lcl: number; usl?: number; lsl?: number }
  /** Null when a spec limit is missing or there are fewer than two samples. */
  cp: number | null
  cpk: number | null
  decimals: number
}
