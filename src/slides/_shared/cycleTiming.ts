// Cycle timing rule shared by Cycles and Run (Fast Cycles), later Shift (Fast Cycles). Times are SECONDS here;
// a slide that thinks in minutes (Cycles) converts at its own edge and may round T to whole minutes there
// (`runTarget(p, 60)`).
// One target per run: T = TMIN / OEE target, rounded once per run (all comparisons use it). Phases are strictly
// greater than the limit:
//   within     elapsed <= T
//   overrun    T < elapsed <= T + G   (amber: still inside the grace period)
//   past-grace elapsed > T + G        (red: the platform opens a stoppage to allocate)
// G = 0 has no overrun phase: past T is red at once. No TMIN or OEE target: no target at all.
export type CyclePhase = 'within' | 'overrun' | 'past-grace'

export interface RunTargetInput {
  /** TMIN, the ideal total cycle duration, seconds. */
  idealSeconds?: number
  /** OEE target 0 to 1, the product's override already resolved. */
  oeeTarget?: number
  /** Grace period after T, seconds. 0 or absent: none. */
  graceSeconds?: number
}

/** T and G in seconds. `roundTo` rounds T once to a step (60: whole minutes; default 1: whole seconds). */
export function runTarget(p: RunTargetInput, roundTo = 1) {
  const target = p.idealSeconds && p.oeeTarget && p.oeeTarget > 0 ? Math.round(p.idealSeconds / p.oeeTarget / roundTo) * roundTo : null
  return { target, grace: p.graceSeconds && p.graceSeconds > 0 ? p.graceSeconds : 0 }
}

/** Unit free: elapsed, target and grace just have to share one unit. */
export function phaseOf(elapsed: number, target: number | null | undefined, grace: number): CyclePhase {
  if (!target || elapsed <= target) return 'within'
  return elapsed <= target + grace ? 'overrun' : 'past-grace'
}

export interface ClockDelta {
  phase: CyclePhase
  /** Time past the TARGET (not past grace) when over, time left when within. */
  amount: number
  over: boolean
}

/** Delta of an elapsed cycle to the target; null without a target. */
export function cycleDelta(elapsed: number | undefined | null, target: number | null | undefined, grace: number): ClockDelta | null {
  if (!target || elapsed == null) return null
  return { phase: phaseOf(elapsed, target, grace), amount: Math.abs(target - elapsed), over: elapsed > target }
}

/** Cycle time in seconds as "m:ss" ("3:41"); from 60 minutes "1h 05m". */
export function formatCycleClock(seconds: number): string {
  const s = Math.round(Math.abs(seconds))
  if (s < 3600) return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}m`
}
