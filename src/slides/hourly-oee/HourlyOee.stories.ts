import type { Meta, StoryObj } from '@storybook/vue3-vite'
import HourlyOee from './HourlyOee.vue'
import { slideRender } from '../_shared/slideStory'
import { hourlyOeeNegative, hourlyOeePositive } from './mock'
import type { HourlyOeeData } from './types'

// Hourly OEE (Single location): location page hourly OEE. Status: Pending approval (round 3).
// Key question: which hours met the OEE target? The hourly chart is the answer and fills the body;
// its title counts the finished hours on target. Design plan in HourlyOee.vue.
// Positive: hour above 100% and a partial current hour. Negative: long location name, target step after a product change, a stopped hour.
const meta: Meta<{ data: HourlyOeeData }> = {
  title: 'Slides/Single location/Hourly OEE',
  ...slideRender<HourlyOeeData>(HourlyOee, (data) => `Hourly ${data.metric}`),
}
export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = { args: { data: hourlyOeePositive } }
export const Negative: Story = { args: { data: hourlyOeeNegative } }
