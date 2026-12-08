import type { CycleProduct } from './types'

// Round 8: one target per run. T = TMIN / OEE target, rounded to whole minutes once per run (all
// comparisons use it). Phases are strictly greater than the limit, in whole minutes:
//   within     elapsed <= T
//   overrun    T < elapsed <= T + G   (amber: still inside the grace period)
//   past-grace elapsed > T + G        (red: the platform opens a stoppage to allocate)
// G = 0 has no overrun phase: past T is red at once. No TMIN or OEE target: no target at all.
export type CyclePhase = 'within' | 'overrun' | 'past-grace'

export function runTarget(p: Pick<CycleProduct, 'idealMinutes' | 'oeeTarget' | 'graceMinutes'>) {
  const target = p.idealMinutes && p.oeeTarget && p.oeeTarget > 0 ? Math.round(p.idealMinutes / p.oeeTarget) : null
  return { target, grace: p.graceMinutes && p.graceMinutes > 0 ? p.graceMinutes : 0 }
}

export function phaseOf(elapsed: number, target: number | null, grace: number): CyclePhase {
  if (!target || elapsed <= target) return 'within'
  return elapsed <= target + grace ? 'overrun' : 'past-grace'
}

export interface ClockDelta {
  phase: CyclePhase
  /** Time past the TARGET (not past grace) when over, time left when within. */
  minutes: number
  over: boolean
}

/** Delta of an elapsed cycle to the target; null without a target. */
export function cycleDelta(elapsed: number | undefined, target: number | null, grace: number): ClockDelta | null {
  if (!target || elapsed == null) return null
  const phase = phaseOf(elapsed, target, grace)
  return { phase, minutes: Math.abs(target - elapsed), over: elapsed > target }
}
