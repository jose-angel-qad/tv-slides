import type { FastCycleAssetRow } from '../_shared/cycleAssets'

// Shift (Fast Cycles) data model (round 4). Times are whole seconds. Counts (withinCount, finishedCount, history)
// are over the SHIFT, each cycle judged against the T of its own product.
// T per product and G are not in the TV payload today (the server should send them with the cycles), as in Run.
export interface ShiftFastCyclesGroup {
  id: string
  product: string
  sku?: string
  /** T of the product, seconds. Null: no target (no line, no zones, neutral bars, no average status). */
  targetSeconds: number | null
  /** Average TOTAL time of the product's finished good cycles of the shift (all assets), seconds. Null until one finishes. */
  averageSeconds: number | null
  /** Assets whose current cycle runs this product, in location order. */
  assets: FastCycleAssetRow[]
}

export interface ShiftFastCyclesData {
  location: string
  /** Start of the shift (ISO local time), shown in the location's short time. */
  shiftStart: string
  /** Unit of the location's count ("lb"). */
  unit: { singular: string; plural: string }
  /** Good output of the shift converted to the location's unit (decimals are real). */
  shiftUnits: number
  /** OEE, or OAE when the enterprise setting targetsAreOAE is on. */
  metric: 'OEE' | 'OAE'
  /** Percent (shown whole). Null when it cannot be computed ("–"). */
  metricValue: number | null
  metricTarget: number
  /** Problem types in the shift. */
  problemTypes: number
  /** Location grace period after T, seconds (0 when unset). */
  graceSeconds: number
  /** One group per product of the assets' current cycles, ordered by each group's first asset in location order. */
  groups: ShiftFastCyclesGroup[]
  /** Assets with nothing to judge against (no cycle running, or a No product cycle): after the groups, no strip. */
  unassigned: FastCycleAssetRow[]
}
