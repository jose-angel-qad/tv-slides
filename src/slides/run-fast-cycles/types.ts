import type { CyclePhase } from '../_shared/cycleTiming'

// Run (Fast Cycles) data model (round 5, proposed cycle logic). Times are whole seconds.
// T (targetSeconds) is the run's target cycle duration = TMIN / OEE target. It is not in the TV payload today:
// the server should send it with the run's cycles. The asset state comes from the open cycle's current status
// period (confirmed: it is being added to the TV payload).
export type AssetState = 'active' | 'inactive' | 'rejected' | 'no-product'
export type AssetMessage = 'rejected' | 'no-product'

export interface FastCycleAssetRow {
  id: string
  name: string
  /** The asset's state, always set: Active or Inactive (the open cycle's current status period), or Rejected / No product (the open cycle has no timing to judge). */
  state: AssetState
  /** The open cycle (elapsed counts waiting), a message when it has no timing to judge, or null when no cycle is running. */
  current: { elapsedSeconds: number } | { message: AssetMessage } | null
  /** Phase of the last finished GOOD cycles, oldest first, at most 12. Rejected and No product are not in it. */
  history: CyclePhase[]
  /** Finished GOOD cycles of the whole run within T, and all finished GOOD cycles of the run (Rejected and No product excluded). Shown as "withinCount / finishedCount". */
  withinCount: number
  finishedCount: number
}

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
  assets: FastCycleAssetRow[]
}
