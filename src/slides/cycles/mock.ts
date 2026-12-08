import type { CyclesData, CycleProduct } from './types'

// TMIN 30m at an OEE target of 50% gives a target cycle of 60m; 10m of grace after it.
const product: CycleProduct = {
  id: 'p1',
  name: 'Salsa Frosties',
  sku: 'K-24',
  unit: { singular: 'lot', plural: 'lots' },
  completed: 8,
  planned: 50,
  averageMinutes: 56,
  idealMinutes: 30,
  oeeTarget: 0.5,
  graceMinutes: 10,
  assets: [
    { id: 'k1', name: 'Kettle 1', state: 'active', elapsedMinutes: 38 },
    { id: 'k2', name: 'Kettle 2', state: 'active', elapsedMinutes: 57 },
    { id: 'k3', name: 'Kettle 3', state: 'active', elapsedMinutes: 64 },
    { id: 'k4', name: 'Kettle 4', state: 'paused', elapsedMinutes: 77 },
    { id: 'k5', name: 'Kettle 5', state: 'paused', elapsedMinutes: 21 },
    { id: 'k6', name: 'Kettle 6', state: 'rejected' },
  ],
}

/** Base state: within target, just under the line, overrun inside grace, past grace (inactive), a short inactive cycle, a rejected cycle. */
export const cyclesPositive: CyclesData = { location: 'Kitchen', products: [product] }

/**
 * Stress case: the product's OEE override of 75% gives a 40m target; Kettle 3 at 2h 15m clamps (widest time cell,
 * "1h 35m overrun"), Kettle 2 is in the overrun zone, Kettle 6 has no product, the run average is past grace.
 */
export const cyclesNegative: CyclesData = {
  location: 'Kitchen',
  products: [
    {
      ...product,
      oeeTarget: 0.75,
      averageMinutes: 58,
      assets: [
        { id: 'k1', name: 'Kettle 1', state: 'active', elapsedMinutes: 38 },
        { id: 'k2', name: 'Kettle 2', state: 'active', elapsedMinutes: 46 },
        { id: 'k3', name: 'Kettle 3', state: 'active', elapsedMinutes: 135 },
        { id: 'k4', name: 'Kettle 4', state: 'paused', elapsedMinutes: 77 },
        { id: 'k5', name: 'Kettle 5', state: 'paused', elapsedMinutes: 21 },
        { id: 'k6', name: 'Kettle 6', state: 'no-product' },
      ],
    },
  ],
}

/** Edge: no grace period (past the target is red at once) . */
export const cyclesNoGrace: CyclesData = { location: 'Kitchen', products: [{ ...product, graceMinutes: 0 }] }
