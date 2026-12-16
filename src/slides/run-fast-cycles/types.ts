
// Run (Fast Cycles) data model (round 5, proposed cycle logic). Times are whole seconds.
// T (targetSeconds) is the run's target cycle duration = TMIN / OEE target. It is not in the TV payload today:
// the server should send it with the run's cycles. The asset state comes from the open cycle's current status
// period (confirmed: it is being added to the TV payload).
export type { AssetState, AssetMessage, FastCycleAssetRow } from '../_shared/cycleAssets'
import type { FastCycleAssetRow } from '../_shared/cycleAssets'

export interface RunFastCyclesData {
  location: string
  product: string
  sku?: string
  /** Unit of the run's count ("batches"). Omit when the run has none. */
  unit?: { singular: string; plural: string }
  completed: number
  planned: number
  /** Average TOTAL cycle time of the run's finished cycles, seconds. Null until one finishes. */
  averageSeconds: number | null
  /** T, seconds. Null: the product has no target (no line, no zones, neutral bars). */
  targetSeconds: number | null
  /** Grace period G after T, seconds (0 when unset). */
  graceSeconds: number
  /** OEE, or OAE when the enterprise setting targetsAreOAE is on: names the column and the target. */
  metric: 'OEE' | 'OAE'
  /** The run's OEE target, percent. Shared by every asset of the run: shown once, in the run card. */
  metricTarget: number
  assets: FastCycleAssetRow[]
}
