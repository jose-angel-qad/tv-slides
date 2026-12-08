// Shared shapes and rules of the Step flow chart (Line balance).

export interface FlowStep {
  id: string
  name: string
  /** Good units completed at this step this shift. */
  completed: number
  /** Units that finished this step and have not started the next one (after the last step too). */
  waiting: number
}

/** The location's WIP safe range. Both bounds are optional and exclusive: a value equal to a bound is outside. */
export interface SafeRange {
  lower?: number
  upper?: number
}

/** A queue is outside the safe range (the only status the product defines). No range = never. */
export function outsideSafeRange(value: number, range?: SafeRange): boolean {
  if (!range) return false
  if (range.upper != null && value >= range.upper) return true
  if (range.lower != null && value <= range.lower) return true
  return false
}

/** The largest queue. Every tied queue is listed; nothing waiting (all 0) has no answer. */
export function mostWaiting(steps: FlowStep[]): { value: number; ids: string[] } {
  const value = steps.reduce((m, s) => Math.max(m, s.waiting), 0)
  return { value, ids: value > 0 ? steps.filter((s) => s.waiting === value).map((s) => s.id) : [] }
}
