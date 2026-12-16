import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Operations from './Operations.vue'
import { slideRender } from '../_shared/slideStory'
import { operationsNothingWaiting, operationsWorkWaiting } from './mock'
import type { OperationsData } from './types'

// Operations (Single location). Key question: what is waiting for someone to act on at this line, and is the run on schedule?
// Hero: the "Waiting for action" card (Status band, problems without a reason, data sheets open, maintenance checks open).
// Context: the run card on top, Run schedule and Shift OEE tiles on the right. Design plan in Operations.vue.
// First pass: Work waiting (base, warning band, behind schedule, amber OEE) and Nothing waiting (positive extreme, star OEE).
const meta: Meta<{ data: OperationsData }> = {
  title: 'Slides/Single location/Operations',
  ...slideRender<OperationsData>(Operations, 'Operations'),
}
export default meta
type Story = StoryObj<typeof meta>

export const WorkWaiting: Story = { name: 'Work waiting', args: { data: operationsWorkWaiting } }
export const NothingWaiting: Story = { name: 'Nothing waiting', args: { data: operationsNothingWaiting } }
