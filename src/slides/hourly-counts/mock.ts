import type { HourlyCountsData } from './types'

const at = (h: number, m = 0) => new Date(2026, 10, 18, h, m)
const slots = (start: number, values: number[]) => values.map((value, i) => ({ hour: at(start + i), value }))

// Positive: 8 slots from 6 AM, 5 of 6 finished hours on target (11 AM missed after an unplanned stop),
// 10 AM target lowered by a 20 minute planned break, current hour 40 minutes in (target prorated), one future slot.
export const hourlyCountsPositive: HourlyCountsData = {
  location: 'Bottling Line 2',
  unit: { singular: 'case', plural: 'cases' },
  hourly: slots(6, [1_342, 1_318, 1_361, 1_306, 902, 1_164, 884, 0]),
  targets: [1_300, 1_300, 1_300, 1_300, 867, 1_300, 867, 1_300],
  currentHourIndex: 6,
}

// Negative: 12 slots (the maximum), shift starts at 6:15 so the 6 AM hour is 45 minutes with a small target,
// a stopped hour at 0, three more misses, values above 10,000, long location name.
export const hourlyCountsNegative: HourlyCountsData = {
  location: 'Palletizing and Packaging Line 3 North Hall',
  unit: { singular: 'case', plural: 'cases' },
  hourly: slots(6, [8_612, 11_540, 11_236, 10_418, 11_890, 0, 9_540, 10_236, 11_402, 10_764, 4_820, 0]),
  targets: [8_400, 11_200, 11_200, 11_200, 11_200, 11_200, 9_333, 11_200, 11_200, 11_200, 4_667, 11_200],
  currentHourIndex: 10,
}
