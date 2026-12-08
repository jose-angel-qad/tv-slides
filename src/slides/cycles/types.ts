// Cycles data model (round 8, business change). One target per run: T = idealMinutes (TMIN) / oeeTarget, with a
// grace period G after it. All optional on purpose: without a target there is no line, no zones and no alerts.
export type AssetState = 'active' | 'paused' | 'rejected' | 'no-product'

export interface CycleAsset {
  id: string
  name: string
  /** State of the newest cycle (the LATEST status period). Overrun is a timing result, not a state. */
  state: AssetState
  /** Whole cycle so far in minutes, waiting included. Absent for Rejected and No product. */
  elapsedMinutes?: number
  /** The newest cycle is finished and no new one is open (handoff: bar frozen, "Finished" in the target column). */
  finished?: boolean
}

export interface CycleProduct {
  id: string
  name: string
  /** Product code (SKU), shown subtle after the name. */
  sku?: string
  unit: { singular: string; plural: string }
  completed: number
  planned: number
  /** Average cycle time of the FINISHED cycles of the run, whole minutes. Null until a cycle finishes. */
  averageMinutes: number | null
  /** TMIN, the ideal cycle duration in minutes. */
  idealMinutes?: number
  /** OEE target 0 to 1, the product's override already resolved (else the location's). */
  oeeTarget?: number
  /** Grace period after the target in minutes (location preference or the product's). 0 or absent: none. */
  graceMinutes?: number
  assets: CycleAsset[]
}

export interface CyclesData {
  location: string
  /** One entry per current run (assets grouped under the product of their newest cycle). */
  products: CycleProduct[]
}
