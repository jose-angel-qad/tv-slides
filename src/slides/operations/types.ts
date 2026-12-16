/** Victory status of the shift OEE in the product: star, green, amber, red (green or red only without target offsets). */
export type OeeLevel = 'star' | 'green' | 'amber' | 'red'

/** The shift the counts and the OEE belong to. */
export type OperationsShift =
  | { state: 'active' }
  /** A shift is planned but has not started: no OEE, no problems. Example start: "6:00 AM". */
  | { state: 'scheduled'; startsAt: string }
  | { state: 'none' }

export interface OperationsRun {
  /** Product name, long names wrap to two lines. */
  product: string
  /** Run id or SKU, shown as the code after the name. */
  code?: string
  completed: number
  planned: number
  /** Unit of measure of the run, for example "POUCH" (same word for one and many). */
  unit: string
  /** Minutes left to make the rest at the target rate. Undefined when the run is complete or has no target rate. */
  timeLeftMinutes?: number
}

export interface OperationsData {
  location: string
  /** Module flags. Data sheets need Compliance, Maintenance needs Reliability. PROVISIONAL: the TV API does not send them today. */
  compliance: boolean
  reliability: boolean
  /** Problems of the current shift with no reason picked yet (not breakdowns). 0 with no shift. */
  problemsWaiting: number
  dataSheetsOpen: number
  maintenanceOpen: number
  shift: OperationsShift
  /** Shift OEE in percent, one decimal. Undefined with no active shift. */
  shiftOee?: number
  oeeLevel?: OeeLevel
  /** False when the enterprise has no target offsets: only green or red, and red reads "Below target". */
  hasTargetOffsets: boolean
  /** Undefined with no run. */
  run?: OperationsRun
  /** Run output minus scheduled output (signed, whole). Undefined when the run reached its planned quantity. */
  unitsVsSchedule?: number
  /** False when the run's target rate is 0 or missing: the schedule cannot be judged. */
  hasTargetRate: boolean
}
