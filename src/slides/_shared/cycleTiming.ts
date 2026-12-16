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

/**
 * Cycle time in seconds with its units, for the Fast Cycles slides (user decision 2026-12-16, so the text never jumps
 * while it ticks): under 60 s "48s" (never "0m 48s"); from 1 minute to under 1 hour "2m 12s", "3m 02s" (seconds always
 * two digits, so the width does not change every second); from 1 hour "1h 05m" (two digit minutes, no seconds).
 * Cycles (slow cycles) is in minutes and keeps its own formatter (formatDuration in utils/format: "38m", "1h 35m").
 */
export function formatCycleTime(seconds: number): string {
  const s = Math.round(Math.abs(seconds))
  const two = (n: number) => String(n).padStart(2, '0')
  if (s < 60) return `${s}s`
  if (s < 3600) return `${Math.floor(s / 60)}m ${two(s % 60)}s`
  return `${Math.floor(s / 3600)}h ${two(Math.floor((s % 3600) / 60))}m`
}
