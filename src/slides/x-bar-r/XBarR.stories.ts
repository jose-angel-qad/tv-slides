import type { Meta, StoryObj } from '@storybook/vue3-vite'
import XBarR from './XBarR.vue'
import { slideRender } from '../_shared/slideStory'
import { xBarRInControl, xBarROutOfControl } from './mock'
import type { XBarRData } from './types'

// X-Bar R (Single location). Key question: is this characteristic in control right now, and if not, what happened?
// Hero: the control status of the latest sample with the failed rule in the Status band; the X-bar chart (control, spec and
// target lines) and the Range chart share one time axis; Cpk, Cp and the run average. Design plan in XBarR.vue.
// First pass: In control (base) and Out of control (limit rule and pattern rule, long names).
const meta: Meta<{ data: XBarRData }> = {
  title: 'Slides/Single location/X-Bar R',
  ...slideRender<XBarRData>(XBarR, 'X-Bar R'),
}
export default meta
type Story = StoryObj<typeof meta>

export const InControl: Story = { name: 'In control', args: { data: xBarRInControl } }
export const OutOfControl: Story = { name: 'Out of control', args: { data: xBarROutOfControl } }
