import type { HourlyOeeData, OeeHour } from './types'

const at = (h: number) => new Date(2026, 10, 18, h)
// Slots from 6 AM. Hours after the current one have no value yet.
const shift = (values: number[], targets: number[], slots: number): OeeHour[] =>
  Array.from({ length: slots }, (_, i) => ({ hour: at(6 + i), value: values[i] ?? null, target: targets[i] ?? targets[targets.length - 1] }))

// Positive: 6 of 8 finished hours on target 85%, one hour above 100%, partial current hour, one future slot.
export const hourlyOeePositive: HourlyOeeData = {
  location: 'Line 22',
  metric: 'OEE',
  hours: shift([86.2, 88.7, 79.4, 91.3, 104.6, 85.4, 83.1, 87.9, 71.8], [85], 10),
  currentHourIndex: 8,
}

// Negative: 2 of 7 finished hours on target, a run of misses mid-shift (one stopped hour at 0.0%),
// the target steps from 85% to 80% at 10 AM after a product change, long location name.
export const hourlyOeeNegative: HourlyOeeData = {
  location: 'Packaging Line 3 West Mezzanine',
  metric: 'OEE',
  hours: shift([88.4, 76.2, 71.5, 0, 68.9, 74.0, 81.3, 61.2], [85, 85, 85, 85, 80], 8),
  currentHourIndex: 7,
}
