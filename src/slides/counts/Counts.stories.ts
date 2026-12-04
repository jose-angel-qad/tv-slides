import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Counts from './Counts.vue'
import { slideRender } from '../_shared/slideStory'
import { countsNegative, countsPositive } from './mock'
import type { CountsData } from './types'

// Counts (Single location). Status: Pending approval (round 3).
// Key question: is the line producing at a steady rate? Cases per minute with the planned rate per run;
// stops and slowdowns marked. Positive: steady, one short stop, the planned rate steps mid-shift.
// Negative: slowdown, an earlier stop, stopped now, long name. Design plan in Counts.vue.
const meta: Meta<{ data: CountsData }> = {
  title: 'Slides/Single location/Counts',
  ...slideRender<CountsData>(Counts, 'Counts'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = { args: { data: countsPositive } }
export const Negative: Story = { name: 'Negative, stopped now', args: { data: countsNegative } }
export const GenericUnit: Story = { name: 'Generic unit name', args: { data: { ...countsPositive, unit: { singular: 'unit', plural: 'units' } } } }
