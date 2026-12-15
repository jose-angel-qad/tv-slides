import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RunFastCycles from './RunFastCycles.vue'
import { slideRender } from '../_shared/slideStory'
import { runFastCyclesNegative, runFastCyclesPositive } from './mock'
import type { RunFastCyclesData } from './types'

// Run (Fast Cycles) (Single location). Key question: is each asset keeping its cycles within target on this run?
// Hero: the "This run" card per asset (N of M finished good cycles within target, tinted by the share), then the 12
// history squares. Current cycle: one bar per asset against one dashed target line (T) with the overrun and past
// grace zones, and its time left or overrun. Run card on top: product, progress, average against target.
// Positive: T 3:30, one asset below 80% (amber), one Inactive, one with no cycle running, one with too few cycles.
// Negative: product OEE override 80% (T 2:38): average past grace, one clamped bar (12:40), a Rejected band, a No
// product row, cards amber and red.
const meta: Meta<{ data: RunFastCyclesData }> = {
  title: 'Slides/Single location/Run (Fast Cycles)',
  ...slideRender<RunFastCyclesData>(RunFastCycles, 'Run (Fast Cycles)'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = { args: { data: runFastCyclesPositive } }
export const Negative: Story = { args: { data: runFastCyclesNegative } }
