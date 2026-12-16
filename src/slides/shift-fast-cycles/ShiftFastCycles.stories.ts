import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ShiftFastCycles from './ShiftFastCycles.vue'
import { slideRender } from '../_shared/slideStory'
import { shiftFastCyclesMany, shiftFastCyclesNegative, shiftFastCyclesNoProduct, shiftFastCyclesPositive } from './mock'
import type { ShiftFastCyclesData } from './types'

// Shift (Fast Cycles) (Single location), round 4.4. Key question: is each asset keeping its cycles within target this
// shift? Top row: OEE (primary), Shift units (secondary), Problems (tertiary), over one table grouped by the product of
// each asset's current cycle, with the OEE of each asset against the shift target.
// Positive: two products (one long name), OEE above target, one dash asset on its first cycle.
// Negative: OEE 71% against 80%, pecan average past the grace period, a long 9m 10s cycle, one rejected cycle.
// Many assets (6, compact): rows reduced, the compact badge.
// Assets without a product: a case story, the final neutral "No product" section.
const meta: Meta<{ data: ShiftFastCyclesData }> = {
  title: 'Slides/Single location/Shift (Fast Cycles)',
  ...slideRender<ShiftFastCyclesData>(ShiftFastCycles, 'Shift (Fast Cycles)'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = { args: { data: shiftFastCyclesPositive } }
export const Negative: Story = { args: { data: shiftFastCyclesNegative } }
export const ManyAssets: Story = { name: 'Many assets (6, compact)', args: { data: shiftFastCyclesMany } }
export const AssetsWithoutProduct: Story = { name: 'Assets without a product', args: { data: shiftFastCyclesNoProduct } }
