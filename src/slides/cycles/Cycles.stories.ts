import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Cycles from './Cycles.vue'
import { slideRender } from '../_shared/slideStory'
import { cyclesNegative, cyclesNoGrace, cyclesPositive } from './mock'
import type { CyclesData } from './types'

// Cycles (Single location). Key question: is each asset's cycle within its target time, and which ones are past
// the grace period? One bar per asset against one dashed target line (T = TMIN / OEE target), the overrun zone and
// the past-grace zone after it, and the time left or past the target per asset.
// Positive (base): within, just under the line, overrun (amber), past grace (red), short, rejected.
// Negative: the product's OEE override (T 40m), a bar that clamps (2h 15m), no product, run average past grace.
// No grace and No target: the edge cases (red right past T; no line, zones or alerts).
const meta: Meta<{ data: CyclesData }> = {
  title: 'Slides/Single location/Cycles',
  ...slideRender<CyclesData>(Cycles, 'Cycles'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = { args: { data: cyclesPositive } }
export const Negative: Story = { args: { data: cyclesNegative } }
export const NoGrace: Story = { args: { data: cyclesNoGrace } }
