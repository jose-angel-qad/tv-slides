export interface OeeHour {
  /** Start of the hour, in site time. */
  hour: Date
  /** OEE (or OAE) in percent. Can exceed 100. `null` is an invalid hour: the slot stays, no bar. */
  value: number | null
  /** Target of the hour in percent. It can change between hours (product change). `null` breaks the line. */
  target: number | null
}

export interface HourlyOeeData {
  location: string
  /** The enterprise setting decides: the slide title reads "Hourly OEE" or "Hourly OAE". */
  metric: 'OEE' | 'OAE'
  /** Every slot of the shift, in order (at least 8). Slots after the current hour are empty. */
  hours: OeeHour[]
  /** Index of the hour in progress. Finished hours come before it. */
  currentHourIndex: number
}
