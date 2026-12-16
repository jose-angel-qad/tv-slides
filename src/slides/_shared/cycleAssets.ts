import type { CyclePhase } from './cycleTiming'

// Asset row of the Fast Cycles slides (Run and Shift). Times are whole seconds.
// The asset state comes from the open cycle's current status period (confirmed: it is being added to the TV payload).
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
  /** OEE (or OAE) of the asset over the run (Run) or the shift (Shift), percent, the TV rounds it to a whole number. Null when the asset has no finished cycle (shown as a dash). */
  oee: number | null
}
