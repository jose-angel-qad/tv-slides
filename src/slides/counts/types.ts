import type { LinePoint } from '../../components/data-viz/LineChart.vue'

/** A run of the shift (current or completed) with its planned rate in units per minute. */
export interface CountsRun {
  start: Date
  /** null while the run is still going. */
  end: Date | null
  plannedRate: number
}

export interface CountsData {
  location: string
  /** Location unit of measure: named once, in the card title. */
  unit: { singular: string; plural: string }
  /** One point per minute, shift start to now (last 24 h at most): units counted in that minute. */
  trend: LinePoint[]
  runs: CountsRun[]
}
