import type { MaterialIconName } from '../icon/MaterialIcon.vue'
import type { Status } from './status'

// Asset states (active, paused, rejected, no-product, scrap) are for a single asset's cycle; a line uses the others.
// `rejected` (warning, delete) is the Fast Cycles asset rows' state; `scrap` is the Cycles slide's Rejected (negative, cancel).
// Run states a line can be in, with their status and filled Material Symbol (Run status badge).
export type RunState = 'running' | 'slow' | 'ramp-up' | 'changeover' | 'stopped' | 'breakdown' | 'inactive' | 'active' | 'rejected' | 'no-product' | 'paused' | 'scrap' | 'unassigned'

export const RUN_STATE: Record<RunState, { label: string; status: Status; icon: MaterialIconName; plainAccent?: boolean }> = {
  running: { label: 'Running', status: 'positive', icon: 'play_arrow_fill' },
  slow: { label: 'Slow running', status: 'warning', icon: 'resume_fill' },
  'ramp-up': { label: 'Ramp up', status: 'neutral', icon: 'trending_up_fill' },
  changeover: { label: 'Changeover', status: 'neutral', icon: 'swap_horiz_fill' },
  stopped: { label: 'Stopped', status: 'negative', icon: 'stop_fill' },
  breakdown: { label: 'Breakdown', status: 'negative', icon: 'error_fill' },
  inactive: { label: 'Inactive', status: 'neutral', icon: 'do_not_disturb_on_fill' },
  // plainAccent: in the plain variant the icon takes data/neutral and the label text/primary (a neutral state that is the row's normal one).
  active: { label: 'Active', status: 'neutral', icon: 'play_arrow_fill', plainAccent: true },
  paused: { label: 'Inactive', status: 'neutral', icon: 'pause_fill' },
  rejected: { label: 'Rejected', status: 'warning', icon: 'delete_fill' },
  scrap: { label: 'Rejected', status: 'negative', icon: 'delete_fill' },
  'no-product': { label: 'No product', status: 'neutral', icon: 'block_fill' },
  // Cycles' No product: warning, the cycle counts toward no run until someone assigns a product (Fast Cycles rows keep the neutral `no-product`).
  unassigned: { label: 'No product', status: 'warning', icon: 'block_fill' },
}
