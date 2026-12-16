import type { CyclePhase } from '../_shared/cycleTiming'
import type { RunFastCyclesData } from './types'

// History from letters, oldest first: w within target, o overrun (inside the grace period), p past grace.
const h = (s: string): CyclePhase[] => [...s].map((c) => (c === 'w' ? 'within' : c === 'o' ? 'overrun' : 'past-grace'))

// "Northfield Foods" kettle line. TMIN 2:06 and an OEE target of 60% give T = 3:30; grace period 0:30.
// completed = the finished good cycles of the six kettles (one batch each): 19 + 18 + 18 + 15 + 17 + 0 = 87 (Kettle 6 is on its first cycle).
const base: RunFastCyclesData = {
  location: 'Kitchen',
  product: 'Buttery pecan mix',
  sku: 'BPM-340',
  unit: { singular: 'batch', plural: 'batches' },
  completed: 87,
  planned: 120,
  averageSeconds: 204, // 3:24
  targetSeconds: 210, // 3:30
  graceSeconds: 30,
  metric: 'OEE',
  metricTarget: 60, // the run's OEE target (T 3:30 = TMIN / 0.6), shared by every asset
  assets: [
    { id: 'k1', name: 'Kettle 1', state: 'active', current: { elapsedSeconds: 132 }, history: h('wwwwwowwwwww'), oee: 88 },
    { id: 'k2', name: 'Kettle 2', state: 'active', current: { elapsedSeconds: 221 }, history: h('wowwwowpwwow'), oee: 60 },
    { id: 'k3', name: 'Kettle 3, stainless 200 gal', state: 'active', current: { elapsedSeconds: 48 }, history: h('wwwwwwwwwwww'), oee: 100 },
    { id: 'k4', name: 'Kettle 4', state: 'inactive', current: null, history: h('wwwowwwwwwow'), oee: 71 },
    { id: 'k5', name: 'Kettle 5, steam jacketed 400 gal', state: 'active', current: { elapsedSeconds: 182 }, history: h('wwwwwwowwwww'), oee: 91 },
    { id: 'k6', name: 'Kettle 6', state: 'active', current: { elapsedSeconds: 100 }, history: h(''), oee: null },
  ],
}

export const runFastCyclesPositive: RunFastCyclesData = base

// Same run with the product's OEE override at 80%: T = 2:38 (TMIN 2:06 / 0.8 = 157.5 s, rounded to whole seconds).
// completed: 19 + 18 + 16 + 8 + 17 + 4 = 82.
export const runFastCyclesNegative: RunFastCyclesData = {
  ...base,
  metricTarget: 80, // the OEE override that gives T = 2:38
  completed: 82,
  averageSeconds: 192, // 3:12, clearly past T + G (2:38 + 0:30) and in line with histories that are mostly red
  targetSeconds: 158,
  assets: [
    { id: 'k1', name: 'Kettle 1', state: 'active', current: { elapsedSeconds: 140 }, history: h('wowwpowowwpo'), oee: 62 },
    { id: 'k2', name: 'Kettle 2', state: 'active', current: { elapsedSeconds: 221 }, history: h('pppopppwppop'), oee: 38 },
    { id: 'k3', name: 'Kettle 3, stainless 200 gal', state: 'active', current: { elapsedSeconds: 760 }, history: h('pppopopppwpp'), oee: 31 },
    { id: 'k4', name: 'Kettle 4', state: 'rejected', current: { message: 'rejected' }, history: h('pwpowpwp'), oee: 45 },
    { id: 'k5', name: 'Kettle 5, steam jacketed 400 gal', state: 'active', current: { elapsedSeconds: 171 }, history: h('wowopowowopo'), oee: 59 },
    { id: 'k6', name: 'Kettle 6', state: 'no-product', current: { message: 'no-product' }, history: h('wowp'), oee: 52 },
  ],
}
