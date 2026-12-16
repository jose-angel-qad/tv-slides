import type { OperationsData } from './types'

// 8-hour shift that started at 1:20 PM. The shell clock says 8:20 PM, so the series ends there:
// 421 one-minute points, the last one is now.
const START = new Date(2026, 10, 18, 13, 20).getTime()
const N = 421
const PLANNED = 24
const at = (i: number) => new Date(START + i * 60_000)

// Seeded noise so the story is stable between reloads.
function rng(seed: number) {
  let s = seed
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
}
function series(seed: number, zeros: [number, number][]) {
  const r = rng(seed)
  const values = Array.from({ length: N }, () => Math.max(0, Math.round(PLANNED + (r() + r() + r() - 1.5) * 4)))
  for (const [from, to] of zeros) for (let i = from; i <= Math.min(to, N - 1); i++) values[i] = 0
  return values
}
const trend = (values: number[]) => values.map((value, i) => ({ t: at(i), value }))

const product = '186WVA Raisin Bran Crunch Original 18.2 oz Family Size'

// Base: 20 items waiting, no breakdown, behind schedule, OEE green, two stops in the trend.
export const operationsItemsWaiting: OperationsData = {
  location: 'Line 1',
  reliability: true,
  compliance: true,
  problemsWaiting: 18,
  dataSheetsOpen: 2,
  maintenanceOpen: 0,
  unit: 'EA',
  unitsVsSchedule: -390,
  shiftOee: 91.7,
  oeeTarget: 85,
  shiftTargetStatus: 'green',
  product,
  etaMinutes: 462,
  trend: trend(series(11, [[96, 101], [262, 265]])),
  plannedRate: PLANNED,
}

// Negative: breakdown on Filler 2 waiting for a response, trend dropping to 0 for the last 20 minutes.
export const operationsBreakdown: OperationsData = {
  ...operationsItemsWaiting,
  problemsWaiting: 18,
  dataSheetsOpen: 3,
  maintenanceOpen: 1,
  breakdown: { asset: 'Filler 2', response: 'waiting' },
  unitsVsSchedule: -1240,
  shiftOee: 61.3,
  shiftTargetStatus: 'red',
  etaMinutes: 618,
  trend: trend(series(23, [[96, 101], [401, 420]])),
}
