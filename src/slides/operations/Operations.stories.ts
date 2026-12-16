import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Operations from './Operations.vue'
import { slideRender } from '../_shared/slideStory'
import { operationsBreakdown, operationsItemsWaiting } from './mock'
import type { OperationsData } from './types'

// Operations (Single location). Key question: what needs attention on this line right now?
// Hero: the attention card (problems without a reason, data sheets open, maintenance checks open)
// under a Status band that summarizes the queue or the breakdown call. Facts: units vs schedule,
// shift OEE, time left. Chart: counts per minute against the planned rate. Design plan in Operations.vue.
// Items waiting: 20 items, no breakdown (warning band). Breakdown: waiting for a response (negative band).
const meta: Meta<{ data: OperationsData }> = {
  title: 'Slides/Single location/Operations',
  ...slideRender<OperationsData>(Operations, 'Operations'),
}
export default meta
type Story = StoryObj<typeof meta>

export const ItemsWaiting: Story = { name: 'Items waiting', args: { data: operationsItemsWaiting } }
export const BreakdownNoResponse: Story = { name: 'Breakdown, no one responding', args: { data: operationsBreakdown } }
