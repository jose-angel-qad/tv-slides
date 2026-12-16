import type { Meta, StoryObj } from '@storybook/vue3-vite'
import XBarR from './XBarR.vue'
import { slideRender } from '../_shared/slideStory'
import { xBarRInControl, xBarROutOfControl } from './mock'
import type { XBarRData } from './types'

// X-Bar R (Single location). Key question: is this characteristic in control?
// Hero: the control status of the latest sample; X-bar and Range charts share one time axis; Cpk and Cp.
// First pass: in control, and out of control (limit rule and pattern rule, long name).
const meta: Meta<{ data: XBarRData }> = {
  title: 'Slides/Single location/X-Bar R',
  ...slideRender<XBarRData>(XBarR, 'X-Bar R'),
}
export default meta
type Story = StoryObj<typeof meta>

export const InControl: Story = { name: 'In control', args: { data: xBarRInControl } }
export const OutOfControl: Story = { name: 'Out of control', args: { data: xBarROutOfControl } }
