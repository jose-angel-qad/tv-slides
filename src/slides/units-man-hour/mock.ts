import type { UnitsManHourData } from './types'

const at = (h: number) => new Date(2026, 10, 18, h)
const slots = (start: number, values: number[]) => values.map((value, i) => ({ hour: at(start + i), value }))

// Positive: 8 slots from 2 PM, crew of 6. 5 of 6 finished hours on target (6 PM missed after a stop),
// 5 PM target lowered by a planned break, current hour 40 minutes in (rate and target are per man hour, so they
// compare directly), one future slot.
export const unitsManHourPositive: UnitsManHourData = {
  location: 'Line 1',
  unit: { singular: 'case', plural: 'cases' },
  hourly: slots(14, [11.2, 10.8, 12.5, 10.1, 8.0, 11.6, 10.9, 0]),
  targets: [10.5, 10.5, 10.5, 9.5, 10.5, 10.5, 11.0, 10.5],
  currentHourIndex: 6,
}

// Negative: 12 slots (the maximum), long location name, low rates where the decimal matters (1.4 against 1.6),
// a down hour at 0.0 with the crew standing by, a crew change at 9 PM that lowers the target step, one hour
// with no crew entered (8 PM, empty slot, target broken). 3 of 10 counted hours on target; current hour below its step.
export const unitsManHourNegative: UnitsManHourData = {
  location: 'Packaging Line 3 West Mezzanine',
  unit: { singular: 'case', plural: 'cases' },
  hourly: [
    { hour: at(14), value: 4.1 },
    { hour: at(15), value: 3.2 },
    { hour: at(16), value: 0 },
    { hour: at(17), value: 3.0 },
    { hour: at(18), value: 4.8 },
    { hour: at(19), value: 2.7 },
    { hour: at(20), value: 0, empty: true },
    { hour: at(21), value: 1.4 },
    { hour: at(22), value: 1.9 },
    { hour: at(23), value: 1.2 },
    { hour: at(24), value: 1.5 },
    { hour: at(25), value: 1.3 },
  ],
  targets: [3.6, 3.6, 3.6, 3.6, 3.6, 3.6, null, 1.6, 1.6, 1.6, 1.6, 1.6],
  currentHourIndex: 11,
}
