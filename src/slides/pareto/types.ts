export type ProblemCategory = 'Availability' | 'Performance' | 'Quality'

/** What the row says about the problem. Unallocated = Speed loss and "No reason" stops (see problemType). */
export type ProblemType = ProblemCategory | 'Unallocated'

export interface ParetoProblem {
  id: string
  /** Problem name as entered ("Spilt product", "No reason"). */
  name: string
  /** Asset name; shown as a prefix ("Case packer - Carton jam"). */
  asset?: string
  category: ProblemCategory
  planned: boolean
  /** Stops nobody gave a reason for (No Reason: Availability or Performance). */
  noReason?: boolean
  /** Computed by the server: expected output minus actual minus what logged problems explain. No time, no count. */
  isSpeedLoss?: boolean
  occurrences: number
  /** Time lost in seconds. Speed loss has none (0). */
  seconds: number
  /** Output the line could have made: the rank and the bar length. */
  potentialUnitsLost: number
}

export interface ParetoData {
  location: string
  unit: { singular: string; plural: string }
  /** Every problem of the shift. The slide ranks them and shows the top 7; totals cover all of them. */
  problems: ParetoProblem[]
}
