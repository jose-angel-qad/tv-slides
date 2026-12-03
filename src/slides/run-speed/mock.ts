import type { RunSpeedData } from './types'

// Wed Nov 18, 8:20 PM: the time the shell header shows in Storybook.
const now = new Date(2026, 10, 18, 20, 20)
const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000)

// Ahead and faster than pace. The numbers follow the product's rules: the ghost is
// produced - unitsAhead = 12,634 (74/min over 171 min), and the ETA is the time left at the pace rate
// (31,608 / 74 = 427 min).
export const runSpeedPositive: RunSpeedData = {
  location: 'Line 22',
  sku: '76797',
  product: 'RZ Apple Sauce Pouch',
  unit: { singular: 'pouch', plural: 'pouches' },
  asOf: now,
  startedAt: minutesAgo(171),
  produced: 16_392.2,
  plannedTotal: 48_000,
  unitsAhead: 3_758,
  speed: 97.5,
  paceRate: 74,
  runAverage: 96,
  plannedRate: 100,
  onScheduleRate: 66.1,
  unplannedDowntimeMinutes: 1,
  etaMinutes: 427,
}

// Behind and slower than pace, started three days ago, long names and a very fast line (200,300/min,
// tests the value next to the gauge) with nine-digit counts. Ghost 1,159,740,000 at 240,000/min =
// 4,832 min (80h 32m), so the run started three days ago; time left 61,600,000 / 240,000 = 257 min, so the ETA
// (20:20 + 4h 17m) falls after midnight: "Tomorrow 12:37 AM".
export const runSpeedNegative: RunSpeedData = {
  location: 'Packaging Line 3 West Mezzanine',
  sku: '7781BX',
  product: '7781BX ORGANIC VANILLA ALMOND BEVERAGE 32 OZ ASEPTIC CARTON 6 PACK, CLUB STORE MULTIPACK WITH RESEALABLE SPOUT, HOLIDAY PROMOTIONAL DISPLAY-READY CASE OF 4',
  unit: { singular: 'carton', plural: 'cartons' },
  asOf: now,
  startedAt: minutesAgo(4_832),
  produced: 1_138_400_000.4,
  plannedTotal: 1_200_000_000,
  unitsAhead: -21_340_000,
  speed: 200_300,
  paceRate: 240_000,
  runAverage: 227_000,
  plannedRate: 260_000,
  onScheduleRate: 232_400,
  unplannedDowntimeMinutes: 47,
  etaMinutes: 257,
}

// Ahead overall, slower than pace now: the status model's hard case. The gauge says negative,
// the car says positive. Ghost 21,260 at 74/min = 287 min; time left 37,500 / 74 = 507 min.
export const runSpeedDisagree: RunSpeedData = {
  location: 'Line 22',
  sku: '76797',
  product: 'RZ Apple Sauce Pouch',
  unit: { singular: 'pouch', plural: 'pouches' },
  asOf: now,
  startedAt: minutesAgo(287),
  produced: 22_500,
  plannedTotal: 60_000,
  unitsAhead: 1_240,
  speed: 65.8,
  paceRate: 74,
  runAverage: 78.4,
  plannedRate: 80,
  onScheduleRate: 70.1,
  unplannedDowntimeMinutes: 6,
  etaMinutes: 507,
}

// Handoff scenarios: variations of the Positive run. Only the fields that change are listed.
const variant = (over: Partial<RunSpeedData>): RunSpeedData => ({ ...runSpeedPositive, ...over })

// On pace in both senses: speed 74.8 is within 2% of the 74 pace, and 40 units is under one minute of output.
export const runSpeedOnPace = variant({ speed: 74.8, unitsAhead: 40, runAverage: 74.4, onScheduleRate: 73.8 })

// Complete: no ETA, no chip, no schedule detail; the car sits at the finish.
export const runSpeedComplete = variant({ produced: 48_000, unitsAhead: 600, speed: 82, etaMinutes: undefined, onScheduleRate: undefined })

// No unplanned downtime recorded: two facts.
export const runSpeedNoDowntime = variant({ unplannedDowntimeMinutes: undefined })

// The scheduled end has passed: "Schedule overrun". Behind and slow; ghost 32,400 (74/min over 438 min).
export const runSpeedOverrun = variant({ startedAt: minutesAgo(438), produced: 30_000, unitsAhead: -2_400, speed: 70, runAverage: 68.5, onScheduleRate: 0, etaMinutes: 243 })

// Speed over the gauge max (130): the arc fills and the needle stops at the end. The value stays 182.6.
export const runSpeedOverMax = variant({ speed: 182.6 })

// Stopped line without a clock: speed 0, behind, the pace keeps running (ghost 22,900 at 74/min over 309 min).
export const runSpeedStopped = variant({ startedAt: minutesAgo(309), produced: 21_000, unitsAhead: -1_900, speed: 0, runAverage: 68, onScheduleRate: 81.2, etaMinutes: 365 })

// Three minutes into the run: nothing made yet, the actual car is at the start line, the ghost just ahead of it.
export const runSpeedAtStart = variant({ startedAt: minutesAgo(3), produced: 0, unitsAhead: -222, speed: 31, runAverage: 0, onScheduleRate: 100, unplannedDowntimeMinutes: undefined, etaMinutes: 649 })

// One minute from the finish: the actual car is at the finish line, the chip flips before its tail.
export const runSpeedAtFinish = variant({ startedAt: minutesAgo(648), produced: 47_926, unitsAhead: 120, speed: 88, runAverage: 74, onScheduleRate: 74, etaMinutes: 1 })

// Very small numbers: decimals under one per minute, a short run.
export const runSpeedSmall = variant({
  unit: { singular: 'batch', plural: 'batches' }, product: 'RZ Slow Cure Resin Batch', startedAt: minutesAgo(68),
  produced: 38, plannedTotal: 120, unitsAhead: 4, speed: 0.4, paceRate: 0.5, runAverage: 0.56, plannedRate: 0.6, onScheduleRate: 0.45,
  unplannedDowntimeMinutes: 12, etaMinutes: 164,
})

// Started on the previous day: "Started Yesterday 5:40 PM". Ghost 118,400 at 74/min over 1,600 min.
export const runSpeedYesterday = variant({ startedAt: minutesAgo(1_600), produced: 121_000, plannedTotal: 200_000, unitsAhead: 2_600, etaMinutes: 1_068 })
