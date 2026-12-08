import type { HourPoint } from '../../components/data-viz/HourlyBarChart.vue'

/**
 * running: the active step is within its target time. overGrace: over the target but inside the
 * location's grace period. over: beyond the grace period (or grace is 0). idle: no step running.
 */
export type StationState = 'running' | 'overGrace' | 'over' | 'idle'

export type ProblemCategory = 'Availability' | 'Performance' | 'Quality' | 'Unallocated'

export interface StationProblem {
  id: string
  name: string
  /** Times it happened this shift. */
  occurrences: number
  secondsLost: number
  /** Problem type as the platform's Problems list shows it. Not confirmed for the station summaries in the source note; absent = neutral marker. */
  category?: ProblemCategory
  /** Planned problem (asterisk) or unplanned (circle). Absent is treated as unplanned. */
  planned?: boolean
}

export interface DiscreteStationData {
  location: string
  station: string
  /** Shell clock; sits inside the current hour of the chart. */
  now: Date
  state: StationState
  /** Seconds left in the step (running), seconds over (overGrace, over) or seconds idle (idle). */
  timerSeconds: number
  /** Unique steps completed at this station this shift. */
  stepsCompleted: number
  /** Mean time per completed step. Absent when no step has completed. */
  averageStepSeconds?: number
  /** Mean target time per step. Absent when no step has completed. */
  averageTargetSeconds?: number
  /** Not computed for a station in the product today; absent shows "Not tracked". */
  quality?: number
  reworked?: number
  /** Sorted by seconds lost, at most three are shown. */
  problems: StationProblem[]
  /** Unique steps by the hour of their final completion; hours without data are `empty`. */
  hourly: HourPoint[]
  currentHourIndex: number
}
