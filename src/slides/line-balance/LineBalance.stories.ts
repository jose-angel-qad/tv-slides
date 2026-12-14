import type { Meta, StoryObj } from '@storybook/vue3-vite'
import LineBalance from './LineBalance.vue'
import { slideRender } from '../_shared/slideStory'
import { lineBalanceBalanced, lineBalancePileUp } from './mock'
import type { LineBalanceData } from './types'

// Line Balance (Single location). Data without a target: Default plus the extreme the plan names.
// Key question: where is work piling up between stations?
const meta: Meta<{ data: LineBalanceData }> = {
  title: 'Slides/Single location/Line Balance',
  ...slideRender<LineBalanceData>(LineBalance, 'Line Balance'),
}
export default meta
type Story = StoryObj<typeof meta>

/** Balanced line: every WIP inside the thresholds, all cards neutral, no marker. */
export const Positive: Story = { args: { data: lineBalanceBalanced } }
/** Pile-up before Wiring: High (12) before Wiring, Low (0) before Testing, negative "Bottleneck" marker above Wiring. */
export const Negative: Story = { args: { data: lineBalancePileUp } }
