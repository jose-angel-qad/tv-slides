import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RunFastCycles from './RunFastCycles.vue'
import { slideRender } from '../_shared/slideStory'
import { runFastCyclesNegative, runFastCyclesPositive } from './mock'
import type { RunFastCyclesData } from './types'

// Run (Fast Cycles) (Single location). Key question: is each asset keeping its cycles within target on this run?
// Final design (user decision 2026-12-16): the "This run" card per asset (N of M finished good cycles within target,
// tinted by the share), the 12 history squares, and the Current cycle as TEXT only: time left or overrun with the
// elapsed time under it. Run card on top: product, progress, average against target.
// Positive: T 3m 30s, one asset below 80% (amber), one Inactive, one with no cycle running, one with too few cycles.
// Negative: product OEE override 80% (T 2m 38s): average past grace, a 12m 40s cycle, a Rejected row, a No product
// row, cards amber and red.
// Secondary option: the previous design with bars, one target line and the overrun zones in the Current cycle column
// (`currentCycleView: 'bars'`), kept as "Alternative with bars" after the two main stories.
const meta: Meta<{ data: RunFastCyclesData }> = {
  title: 'Slides/Single location/Run (Fast Cycles)',
  ...slideRender<RunFastCyclesData>(RunFastCycles, 'Run (Fast Cycles)'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = { args: { data: runFastCyclesPositive } }
export const Negative: Story = { args: { data: runFastCyclesNegative } }
// The secondary option (bars) lives in RunFastCycles.local.stories.ts, which the published Storybook does not load.
