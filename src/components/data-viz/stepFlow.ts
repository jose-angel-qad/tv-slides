// Shared shapes and rules of the Step flow chart (Line balance).

export interface LineBalanceStep {
  id: string
  name: string
  /** Position in the physical process. Can be fractional. The chart sorts by it, never by input order. */
  sequenceOrder: number
  /** Good units completed at this step in the current shift (voided excluded). */
  stepsCompleted: number
  /** Units that finished the previous step and wait to enter this one. Undefined for the first step. */
  incomingWip?: number
}

export type WipState = 'high' | 'low' | 'neutral'

/** Alert state of one WIP buffer. Inclusive bounds, both optional, High first when they overlap. */
export function wipState(wip: number, lower?: number | null, upper?: number | null): WipState {
  if (upper != null && wip >= upper) return 'high'
  if (lower != null && wip <= lower) return 'low'
  return 'neutral'
}

/** Steps in process order. */
export function sortSteps(steps: LineBalanceStep[]): LineBalanceStep[] {
  return [...steps].sort((a, b) => a.sequenceOrder - b.sequenceOrder)
}

/**
 * The station(s) whose incoming WIP is the largest AND in High alert (a bottleneck). Every tied station is
 * listed. Null when nothing waits (max 0, or no buffers), when no upper threshold is configured, or when the
 * largest WIP is below it: a healthy line has no bottleneck.
 */
export function stationMarker(steps: LineBalanceStep[], upper?: number | null): { ids: string[] } | null {
  const buffers = steps.filter((s) => s.incomingWip != null)
  const max = buffers.reduce((m, s) => Math.max(m, s.incomingWip as number), 0)
  if (max <= 0 || upper == null || max < upper) return null
  return { ids: buffers.filter((s) => s.incomingWip === max).map((s) => s.id) }
}

/** Header text of the location's WIP alert rule: a label and its value. Null when no threshold is configured. */
export function wipAlertSummary(lower?: number | null, upper?: number | null): { label: string; value: string } | null {
  const parts: string[] = []
  if (lower != null) parts.push(`Low ≤ ${lower}`)
  if (upper != null) parts.push(`High ≥ ${upper}`)
  if (!parts.length) return null
  return {
    label: `Work in progress (WIP) ${parts.length > 1 ? 'alerts' : 'alert'}`,
    value: `${parts.join(' · ')} units`,
  }
}
