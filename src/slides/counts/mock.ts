import type { CountsData, CountsRun } from './types'

// 8-hour shift that started at 1:20 PM. The shell clock says 8:20 PM, so the series ends there:
// 421 one-minute points, the last one is now.
const START = new Date(2026, 10, 18, 13, 20).getTime()
const N = 421
const at = (i: number) => new Date(START + i * 60_000)

// Seeded noise so the story is stable between reloads.
function rng(seed: number) {
  let s = seed
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
}

// Two runs: 8.0 per minute until 5:10 PM (index 230), then 7.5 (the planned rate changes mid-shift).
const STEP = 230
const runs: CountsRun[] = [
  { start: at(0), end: at(STEP - 1), plannedRate: 8 },
  { start: at(STEP), end: null, plannedRate: 7.5 },
]

function series(seed: number, edits: { from: number; to: number; value: (i: number) => number }[]) {
  const r = rng(seed)
  const values = Array.from({ length: N }, (_, i) => {
    const planned = i < STEP ? 8 : 7.5
    // Whole units close to the plan: planned rate plus a small spread (mostly within one unit).
    return Math.max(0, Math.round(planned + (r() + r() + r() - 1.5) * 0.9))
  })
  for (const e of edits) for (let i = e.from; i <= Math.min(e.to, N - 1); i++) values[i] = e.value(i)
  return values
}
const trend = (values: number[]) => values.map((value, i) => ({ t: at(i), value }))
const noise = (list: number[]) => (i: number) => list[i % list.length]

// Steady: a few one-minute drops (unmarked), one short stop (4 minutes).
const steady = series(7, [
  { from: 118, to: 118, value: () => 0 },
  { from: 236, to: 239, value: () => 0 },
  { from: 366, to: 366, value: () => 0 },
])

// Unsteady: an early stop (9 minutes), a slowdown (18 minutes), then stopped for the last 14 minutes.
const unsteady = series(11, [
  { from: 96, to: 104, value: () => 0 },
  { from: 150, to: 150, value: () => 0 },
  { from: 255, to: 272, value: noise([4, 5, 4, 3, 5, 4, 4, 5, 3]) },
  { from: N - 14, to: N - 1, value: () => 0 },
])

export const countsPositive: CountsData = {
  location: 'Line 1',
  unit: { singular: 'case', plural: 'cases' },
  trend: trend(steady),
  runs,
}

export const countsNegative: CountsData = {
  location: 'Packaging Line 3 West Mezzanine',
  unit: { singular: 'case', plural: 'cases' },
  trend: trend(unsteady),
  runs,
}
