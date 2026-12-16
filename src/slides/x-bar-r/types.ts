import type { GapPoint } from '../../components/data-viz/LineChart.vue'

/** The product's enabled rules, highest priority first. */
export type XBarRule = 'above-ucl' | 'below-lcl' | 'nine-one-side' | 'six-trend' | 'two-of-three' | 'four-of-five'

export interface FailedRule {
  rule: XBarRule
  /** Side of the center line, or the trend direction (up = rising or high side). */
  direction: 'up' | 'down'
}

export interface XBarRData {
  location: string
  /** Characteristic name with its tag, for example "Case weight [QA]". */
  characteristic: string
  /** Product the samples belong to. Missing: no subtitle. */
  productName?: string
  /** Decimals of the characteristic: every value on the slide uses them. */
  decimals: number
  /**
   * Control status of the latest saved sample (it can come from an earlier run's last sample).
   * `none`: the characteristic has no status.
   */
  status: 'in-control' | 'out-of-control' | 'none'
  /** Failed rules of the latest sample, highest priority first. Empty when in control. */
  failedRules: FailedRule[]
  /** Average of each sample, oldest first. Deleted samples are not included. */
  xbar: GapPoint[]
  /** Range of each sample, same samples and times as `xbar`. A null value (the padding range of a moving range) is left out. */
  range: GapPoint[]
  /** Current limits (the latest sample's). Any can be missing; USL and LSL are typed on the characteristic. */
  limits: { ucl?: number; lcl?: number; target?: number; usl?: number; lsl?: number }
  /** Null when it cannot be computed (`cpReason` says why). */
  cp: number | null
  cpk: number | null
  /** Why Cp and Cpk are not available, for example "Needs both spec limits". */
  cpReason?: string
  /** Average of every reading of the run. Null when there is no sample. */
  runAverage: number | null
}
