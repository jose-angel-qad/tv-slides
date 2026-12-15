import type { CyclePhase } from '../_shared/cycleTiming'
import type { RunFastCyclesData } from './types'

// History from letters, oldest first: w within target, o overrun (inside the grace period), p past grace.
const h = (s: string): CyclePhase[] => [...s].map((c) => (c === 'w' ? 'within' : c === 'o' ? 'overrun' : 'past-grace'))

// "Northfield Foods" kettle line. TMIN 2:06 and an OEE target of 60% give T = 3:30; grace period 0:30.
// completed = the finished good cycles of the six kettles (one batch each): 19 + 18 + 18 + 15 + 17 + 4 = 91.
const base: RunFastCyclesData = {
  location: 'Kitchen',
  product: 'Buttery pecan mix',
  sku: 'BPM-340',
  unit: { singular: 'batch', plural: 'batches' },
  completed: 91,
  planned: 120,
  averageSeconds: 204, // 3:24
  targetSeconds: 210, // 3:30
  graceSeconds: 30,
  assets: [
    { id: 'k1', name: 'Kettle 1', state: 'active', current: { elapsedSeconds: 132 }, history: h('wwwwwowwwwww'), withinCount: 17, finishedCount: 19 },
    { id: 'k2', name: 'Kettle 2', state: 'active', current: { elapsedSeconds: 221 }, history: h('wowwwowpwwow'), withinCount: 14, finishedCount: 18 },
    { id: 'k3', name: 'Kettle 3, stainless 200 gal', state: 'active', current: { elapsedSeconds: 48 }, history: h('wwwwwwwwwwww'), withinCount: 18, finishedCount: 18 },
    { id: 'k4', name: 'Kettle 4', state: 'inactive', current: null, history: h('wwwowwwwwwow'), withinCount: 12, finishedCount: 15 },
    { id: 'k5', name: 'Kettle 5, steam jacketed 400 gal', state: 'active', current: { elapsedSeconds: 182 }, history: h('wwwwwwowwwww'), withinCount: 16, finishedCount: 17 },
    { id: 'k6', name: 'Kettle 6', state: 'active', current: { elapsedSeconds: 100 }, history: h('wwww'), withinCount: 4, finishedCount: 4 },
  ],
}

export const runFastCyclesPositive: RunFastCyclesData = base

// Same run with the product's OEE override at 80%: T = 2:38 (TMIN 2:06 / 0.8 = 157.5 s, rounded to whole seconds).
// completed: 19 + 18 + 16 + 8 + 17 + 4 = 82.
export const runFastCyclesNegative: RunFastCyclesData = {
  ...base,
  completed: 82,
  averageSeconds: 192, // 3:12, clearly past T + G (2:38 + 0:30) and in line with histories that are mostly red
  targetSeconds: 158,
  assets: [
    { id: 'k1', name: 'Kettle 1', state: 'active', current: { elapsedSeconds: 140 }, history: h('wowwpowowwpo'), withinCount: 10, finishedCount: 19 },
    { id: 'k2', name: 'Kettle 2', state: 'active', current: { elapsedSeconds: 221 }, history: h('pppopppwppop'), withinCount: 6, finishedCount: 18 },
    { id: 'k3', name: 'Kettle 3, stainless 200 gal', state: 'active', current: { elapsedSeconds: 760 }, history: h('pppopopppwpp'), withinCount: 5, finishedCount: 16 },
    { id: 'k4', name: 'Kettle 4', state: 'rejected', current: { message: 'rejected' }, history: h('ppowpppp'), withinCount: 3, finishedCount: 8 },
    { id: 'k5', name: 'Kettle 5, steam jacketed 400 gal', state: 'active', current: { elapsedSeconds: 171 }, history: h('wowopowowopo'), withinCount: 9, finishedCount: 17 },
    { id: 'k6', name: 'Kettle 6', state: 'no-product', current: { message: 'no-product' }, history: h('wowp'), withinCount: 2, finishedCount: 4 },
  ],
}
