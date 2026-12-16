import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ShiftFastCycles from './ShiftFastCycles.vue'
import { slideRender } from '../_shared/slideStory'
import { shiftFastCyclesMany, shiftFastCyclesNegative, shiftFastCyclesPositive } from './mock'
import type { ShiftFastCyclesData } from './types'

// Shift (Fast Cycles) (Single location), round 4.1. Key question: is each asset keeping its cycles within target this
// shift? Top row: the shift total On target / Completed (hero, sum of the rows) and three small context cards (units,
// OEE with target, problem types), over one table grouped by the product of each asset's current cycle.
// Positive (81 / 91, check): two products (one long name, Kettle 5 changed product mid shift), OEE above target, one asset idle.
// Negative (50 / 89, amber): OEE 71.3% against 80%, pecan average past the grace period, a clipped 12:40 bar, one rejected cycle, one
// asset with no product.
const meta: Meta<{ data: ShiftFastCyclesData }> = {
  title: 'Slides/Single location/Shift (Fast Cycles)',
  ...slideRender<ShiftFastCyclesData>(ShiftFastCycles, 'Shift (Fast Cycles)'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = { args: { data: shiftFastCyclesPositive } }
export const Negative: Story = { args: { data: shiftFastCyclesNegative } }
export const ManyAssets: Story = { name: 'Many assets (6, compact)', args: { data: shiftFastCyclesMany } }
