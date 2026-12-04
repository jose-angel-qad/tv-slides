import type { PeriodBand } from '../../components/data-viz/LineChart.vue'
import { formatDuration } from '../../utils/format'
import type { CountsRun } from './types'

// Stops and slowdowns for the Counts slide. The product does not mark them: this is our rule, derived
// from the per-minute counts (design plan in Counts.vue, logged in docs/agent/questions.md).
//
// - Stop: STOP_MIN_MINUTES (1) or more consecutive minutes at 0, so every drop to 0 is marked. Only stops of
//   STOP_LABEL_MIN_MINUTES (3) or more, and a stop still open at the last minute, carry the "Stop 4m" label;
//   shorter ones are a tinted band alone.
// - Slowdown: SLOW_MIN_MINUTES or more consecutive minutes above 0 and below SLOW_RATIO of that minute's
//   planned rate. Minutes with no planned rate (between runs, rate list failed) never count as slow.
// - A period still open at the last minute reaches the right edge; its label is the time elapsed so far.
// - Zero minutes during planned breaks also read as stops: the data cannot tell them apart.
export const STOP_MIN_MINUTES = 1
export const STOP_LABEL_MIN_MINUTES = 3
export const SLOW_MIN_MINUTES = 5
export const SLOW_RATIO = 0.8

/** Planned rate per minute, by point index (null where no run covers the minute). */
export function plannedRateByIndex(startMs: number, length: number, runs: CountsRun[]): (number | null)[] {
  const out: (number | null)[] = new Array(length).fill(null)
  for (const r of runs) {
    if (!(r.plannedRate > 0)) continue
    const from = Math.max(0, Math.ceil((r.start.getTime() - startMs) / 60_000))
    const to = Math.min(length - 1, r.end ? Math.floor((r.end.getTime() - startMs) / 60_000) : length - 1)
    for (let i = from; i <= to; i++) out[i] = r.plannedRate
  }
  return out
}

/** Index ranges (inclusive) where `test` holds for at least `min` consecutive minutes. */
function streaks(length: number, min: number, test: (i: number) => boolean): [number, number][] {
  const out: [number, number][] = []
  let from = -1
  for (let i = 0; i <= length; i++) {
    if (i < length && test(i)) {
      if (from < 0) from = i
    } else if (from >= 0) {
      if (i - from >= min) out.push([from, i - 1])
      from = -1
    }
  }
  return out
}

export function findPeriods(values: number[], planned: (number | null)[]): PeriodBand[] {
  const stops = streaks(values.length, STOP_MIN_MINUTES, (i) => values[i] === 0).map(([from, to]) => ({ from, to, status: 'negative' as const, label: to - from + 1 >= STOP_LABEL_MIN_MINUTES || to === values.length - 1 ? `Stop ${formatDuration(to - from + 1)}` : undefined }))
  const slows = streaks(values.length, SLOW_MIN_MINUTES, (i) => {
    const p = planned[i]
    return p != null && values[i] > 0 && values[i] < p * SLOW_RATIO
  }).map(([from, to]) => ({ from, to, status: 'warning' as const, label: `Slow ${formatDuration(to - from + 1)}` }))
  return [...stops, ...slows].sort((a, b) => a.from - b.from)
}

/** Mean of the last `n` complete minutes (the minute in progress, the last point, is left out). */
export function recentRate(values: number[], n = 5): number {
  const w = values.slice(Math.max(0, values.length - 1 - n), values.length - 1)
  return w.length ? w.reduce((a, b) => a + b, 0) / w.length : 0
}
