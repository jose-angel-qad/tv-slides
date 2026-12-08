import type { DiscreteLocationData } from './types'

const at = (h: number, m = 0) => new Date(2026, 10, 18, h, m)
// Eight slots from 2 AM; the slot at `current` is in progress.
const hourly = (values: number[], stopped: number[] = []) =>
  values.map((value, i) => ({ hour: at(2 + i), value, stopped: stopped.includes(i) || undefined }))

// On pace: 34 units in 6 h 4 min (5.6 units/h), OEE 13.3 points above target.
export const discreteLocationOnPace: DiscreteLocationData = {
  location: 'Cell Module Assembly Line',
  now: at(8, 4),
  unit: { singular: 'unit', plural: 'units' },
  finished: 34,
  oee: 93.3,
  oeeTarget: 80,
  cycleSeconds: 642,
  unitsPerHour: 5.6,
  quality: 98.5,
  reworked: 1,
  hourly: hourly([5, 6, 6, 5, 6, 5, 1, 0]),
  currentHourIndex: 6,
}

// Below target: long name, 18 units, a full hour at 0 (the 5 AM hour stopped).
export const discreteLocationBelowTarget: DiscreteLocationData = {
  ...discreteLocationOnPace,
  location: 'Cell Module Assembly Line 3 Final Test',
  now: at(8, 12),
  finished: 18,
  oee: 61.4,
  cycleSeconds: 1265,
  unitsPerHour: 2.9,
  quality: 91.2,
  reworked: 3,
  hourly: hourly([4, 3, 3, 0, 4, 3, 1, 0], [3]),
}
