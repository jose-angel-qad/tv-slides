import type { CyclePhase } from '../_shared/cycleTiming'
import type { ShiftFastCyclesData } from './types'

// History from letters, oldest first: w within target, o overrun (inside the grace period), p past grace.
const h = (s: string): CyclePhase[] => [...s].map((c) => (c === 'w' ? 'within' : c === 'o' ? 'overrun' : 'past-grace'))

// "Northfield Foods" kettle line, Kitchen, shift since 2:00 PM. Grace period 0:30.
// Pecan mix: TMIN 2:06 and an OEE target of 60% give T = 3:30. Granola clusters: T = 4:30.
// Counts are over the shift, each cycle judged against the T of its own product. Kettle 5 switched from pecan to
// granola during the shift, so its cells mix both products.
const common = {
  location: 'Kitchen',
  shiftStart: '2026-12-15T14:00:00',
  unit: { singular: 'lb', plural: 'lb' },
  metric: 'OEE' as const,
  metricTarget: 80,
  graceSeconds: 30,
}
const pecan = { id: 'bpm-340', product: 'Buttery pecan mix', sku: 'BPM-340' }
const granola = { id: 'acg-310', product: 'Almond cranberry granola clusters, family size', sku: 'ACG-310', targetSeconds: 270 as number | null } // T 4:30

// Base scenarios show 5 asset rows: 3 on the first product, 2 on the second (user decision 2026-12-16).
const base: ShiftFastCyclesData = {
  ...common,
  shiftUnits: 3915.18,
  metricValue: 82.4,
  problemTypes: 2,
  groups: [
    {
      ...pecan,
      targetSeconds: 210, // 3:30
      averageSeconds: 204, // 3:24
      assets: [
        { id: 'k1', name: 'Kettle 1', state: 'active', current: { elapsedSeconds: 132 }, history: h('wwwwwowwwwww'), oee: 91 },
        { id: 'k2', name: 'Kettle 2', state: 'active', current: { elapsedSeconds: 221 }, history: h('wowwwowpwwow'), oee: 80 },
        { id: 'k3', name: 'Kettle 3', state: 'active', current: { elapsedSeconds: 182 }, history: h('wwwowwwwwwww'), oee: 93 },
      ],
    },
    {
      ...granola,
      averageSeconds: 252, // 4:12
      assets: [
        { id: 'k4', name: 'Kettle 4', state: 'active', current: { elapsedSeconds: 100 }, history: h(''), oee: null },
        { id: 'k5', name: 'Kettle 5', state: 'active', current: { elapsedSeconds: 48 }, history: h('wwwwwowwwwwo'), oee: 86 },
      ],
    },
  ],
  unassigned: [],
}

export const shiftFastCyclesPositive: ShiftFastCyclesData = base

// Same shift, rough: the pecan product at the same T = 3:30, but the kettles run long, OEE below target, five problem types.
// 5 rows: pecan 3 (within, past grace, a long 9m 10s), granola 2 (a rejected cycle, one within).
export const shiftFastCyclesNegative: ShiftFastCyclesData = {
  ...base,
  shiftUnits: 2406.4,
  metricValue: 71.3, // shown as 71%
  problemTypes: 5,
  groups: [
    {
      ...pecan,
      targetSeconds: 210, // 3:30, same as the Positive story
      averageSeconds: 265, // 4:25, past T + G (4:00)
      assets: [
        { id: 'k1', name: 'Kettle 1', state: 'active', current: { elapsedSeconds: 140 }, history: h('wwwwwowwwwww'), oee: 84 },
        { id: 'k2', name: 'Kettle 2', state: 'active', current: { elapsedSeconds: 260 }, history: h('pppopppwppop'), oee: 31 },
        { id: 'k3', name: 'Kettle 3', state: 'active', current: { elapsedSeconds: 760 }, history: h('pppopopppwpp'), oee: 24 },
      ],
    },
    {
      ...granola,
      averageSeconds: 288, // 4:48, past T, within T + G (5:00)
      assets: [
        { id: 'k4', name: 'Kettle 4', state: 'rejected', current: { message: 'rejected' }, history: h('wowp'), oee: 52 },
        { id: 'k5', name: 'Kettle 5', state: 'active', current: { elapsedSeconds: 190 }, history: h('wwwwwowwwwwo'), oee: 80 },
      ],
    },
  ],
  unassigned: [],
}

// Many assets: 6 kettles on two products (4 + 2, one idle at the end). Rows plus strips exceed the budget, so the
// On target / Completed badge steps down to the compact size (the density mechanism of the slide).
export const shiftFastCyclesMany: ShiftFastCyclesData = {
  ...base,
  groups: [
    {
      ...pecan,
      targetSeconds: 210,
      averageSeconds: 204,
      assets: [
        { id: 'k1', name: 'Kettle 1', state: 'active', current: { elapsedSeconds: 132 }, history: h('wwwwwowwwwww'), oee: 91 },
        { id: 'k2', name: 'Kettle 2', state: 'active', current: { elapsedSeconds: 221 }, history: h('wowwwowpwwow'), oee: 80 },
        { id: 'k3', name: 'Kettle 3', state: 'active', current: { elapsedSeconds: 48 }, history: h('wwwwwwwwwwww'), oee: 100 },
        { id: 'k4', name: 'Kettle 4', state: 'active', current: { elapsedSeconds: 182 }, history: h('wwwowwwwwwww'), oee: 92 },
      ],
    },
    {
      ...granola,
      averageSeconds: 252,
      assets: [
        { id: 'k5', name: 'Kettle 5', state: 'active', current: { elapsedSeconds: 100 }, history: h(''), oee: null },
        { id: 'k6', name: 'Kettle 6', state: 'inactive', current: null, history: h('wwwwwowwwwwo'), oee: 80 },
      ],
    },
  ],
  unassigned: [],
}

// Assets without a product: a machine with no product cannot belong to a product group, so it goes to a final neutral
// "No product" section. Case story, not Positive or Negative. 4 rows, 3 strips (the base row height holds).
export const shiftFastCyclesNoProduct: ShiftFastCyclesData = {
  ...base,
  groups: [
    { ...base.groups[0], assets: base.groups[0].assets.slice(0, 2) },
    { ...base.groups[1], assets: base.groups[1].assets.slice(1, 2) },
  ],
  unassigned: [{ id: 'k6', name: 'Kettle 6', state: 'no-product', current: { message: 'no-product' }, history: h('wwwwwowwwwwo'), oee: 80 }],
}
