import type { Meta, StoryObj } from '@storybook/vue3-vite'
import HourlyCounts from './HourlyCounts.vue'
import { slideRender } from '../_shared/slideStory'
import { hourlyCountsNegative, hourlyCountsPositive } from './mock'
import type { HourlyCountsData } from './types'

// Hourly counts (Single location). Status: Pending approval (round 3).
// Key question: which hours met the count target? The hourly chart fills the body and its title counts the
// finished hours on target. Positive: planned break step, partial current hour. Negative: 12 slots, stopped hour,
// values above 10,000, long location name. Design plan in HourlyCounts.vue.
const meta: Meta<{ data: HourlyCountsData }> = {
  title: 'Slides/Single location/Hourly Counts',
  ...slideRender<HourlyCountsData>(HourlyCounts, 'Hourly counts'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = { args: { data: hourlyCountsPositive } }
export const Negative: Story = { args: { data: hourlyCountsNegative } }
