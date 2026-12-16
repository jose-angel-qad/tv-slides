import type { LinePoint } from '../../components/data-viz/LineChart.vue'

/** Response state of the first breakdown call (the product shows it as a full screen takeover). */
export interface OperationsBreakdown {
  /** Asset or breakdown name, for example "Filler 2". */
  asset: string
  response: 'waiting' | 'none' | 'accepted'
  /** Name of the person attending, when the call was accepted. */
  attendee?: string
}

/** Victory status of the shift OEE in the product: star, green, amber, red. */
export type OeeTargetStatus = 'star' | 'green' | 'amber' | 'red'

export interface OperationsData {
  location: string
  /** Reliability shows breakdowns in the band; Compliance shows the data sheets row. */
  reliability: boolean
  compliance: boolean
  /** Problems of the shift with no reason picked yet. */
  problemsWaiting: number
  dataSheetsOpen: number
  maintenanceOpen: number
  breakdown?: OperationsBreakdown
  /** Location unit code for the units fact, for example "EA". */
  unit: string
  /** Run output minus planned output (signed). Undefined when the run reached its planned quantity. */
  unitsVsSchedule?: number
  shiftOee: number
  /** Shift OEE target, shown as the reference under the value. */
  oeeTarget: number
  shiftTargetStatus: OeeTargetStatus
  /** Run product, long names wrap. Undefined with no run. */
  product?: string
  /** Minutes left to make the rest at target pace. Undefined when the run is complete. */
  etaMinutes?: number
  /** Count per minute for the shift, one point per minute. */
  trend: LinePoint[]
  /** Standard rate per minute of the run (without the target percent). */
  plannedRate: number
}
