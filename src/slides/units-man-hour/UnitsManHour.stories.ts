import type { Meta, StoryObj } from '@storybook/vue3-vite'
import UnitsManHour from './UnitsManHour.vue'
import { slideRender } from '../_shared/slideStory'
import { unitsManHourNegative, unitsManHourPositive } from './mock'
import type { UnitsManHourData } from './types'

// Units/man hour (Single location). Status: Pending approval (round 3).
// Key question: was labor productivity on target each hour? The hourly chart fills the body like Hourly Counts and its
// title counts the finished hours on target. Positive: planned break step, partial current hour. Negative: 12 slots,
// down hour, no-crew hour, crew change, one-decimal rates, long location name. Design plan in UnitsManHour.vue.
const meta: Meta<{ data: UnitsManHourData }> = {
  title: 'Slides/Single location/Units per man hour',
  ...slideRender<UnitsManHourData>(UnitsManHour, 'Units per man hour'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = { args: { data: unitsManHourPositive } }
export const Negative: Story = { args: { data: unitsManHourNegative } }
