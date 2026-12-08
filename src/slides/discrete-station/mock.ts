import type { DiscreteStationData } from './types'

const at = (h: number, m = 0) => new Date(2026, 10, 18, h, m)
// Eight slots from 2 AM; the slot at `current` is in progress, later ones are empty.
const hourly = (values: number[], current: number) =>
  values.map((value, i) => ({ hour: at(2 + i), value, empty: i > current || undefined }))

// On time: 14 steps in 6 h 4 min, step 02:44 from its target, average under target.
export const discreteStationOnTime: DiscreteStationData = {
  location: 'Cell Module Assembly',
  station: 'Station 3',
  now: at(8, 4),
  state: 'running',
  timerSeconds: 164,
  stepsCompleted: 14,
  averageStepSeconds: 595,
  averageTargetSeconds: 630,
  quality: 98.5,
  reworked: 1,
  problems: [
    { id: 'a', name: 'Waiting for materials', occurrences: 9, secondsLost: 247, category: 'Availability' },
    { id: 'b', name: 'Missing parts', occurrences: 4, secondsLost: 142, category: 'Performance', planned: true },
    { id: 'c', name: 'Torque tool fault', occurrences: 2, secondsLost: 96, category: 'Quality' },
    { id: 'd', name: 'Label printer jam', occurrences: 1, secondsLost: 75, category: 'Unallocated' },
  ],
  // Hours 2 to 7 AM finished (the 5 AM hour at 0), 8 AM in progress, 9 AM still to come.
  hourly: hourly([2, 3, 2, 0, 3, 3, 1, 0], 6),
  currentHourIndex: 6,
}

// Over step time: long names, beyond grace, slow average, quality not tracked, two hours at 0.
export const discreteStationOverStepTime: DiscreteStationData = {
  location: 'Harness Cell 4',
  station: 'Station 7, harness seating',
  now: at(8, 12),
  state: 'over',
  timerSeconds: 372,
  stepsCompleted: 4,
  averageStepSeconds: 757,
  averageTargetSeconds: 300,
  problems: [
    { id: 'a', name: 'Connector does not seat on the first try', occurrences: 6, secondsLost: 1320, category: 'Availability' },
  ],
  hourly: hourly([1, 0, 1, 1, 0, 0, 1, 0], 6),
  currentHourIndex: 6,
}

// Many problems of mixed types and planned flags: five rows in the data, three shown plus the "+2 more" line, one without a type.
export const discreteStationManyProblems: DiscreteStationData = {
  ...discreteStationOnTime,
  problems: [
    { id: 'a', name: 'Waiting for materials', occurrences: 9, secondsLost: 1480, category: 'Availability' },
    { id: 'b', name: 'Planned changeover to the next product code', occurrences: 2, secondsLost: 1260, category: 'Availability', planned: true },
    { id: 'c', name: 'Scanner misreads the carton label', occurrences: 7, secondsLost: 540, category: 'Quality' },
    { id: 'd', name: 'Slow cycle on the sealing head', occurrences: 3, secondsLost: 300, category: 'Performance' },
    { id: 'e', name: 'No reason', occurrences: 1, secondsLost: 120 },
  ],
}
