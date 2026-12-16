import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Pareto from './Pareto.vue'
import { slideRender } from '../_shared/slideStory'
import { paretoDefault, paretoEmpty, paretoMany } from './mock'
import type { ParetoData } from './types'

// Pareto (Single location). Status: first pass, round 4.1. Data without a target: no status.
// Key question: what cost this line the most output this shift? One ranked table in a card with no header row: Problem
// (marker, count, name, type) and Output lost (bar, then output and time in one label). The last row sums the problems
// not shown; the legend sits under the card. Base: ten problems, seven shown and a "3 more problems" row. Extreme:
// fourteen, long names that wrap, large values. No problems: the Empty state message. Design plan in Pareto.vue.
const meta: Meta<{ data: ParetoData }> = {
  title: 'Slides/Single location/Pareto',
  ...slideRender<ParetoData>(Pareto, 'Pareto'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { data: paretoDefault } }
export const ManyProblems: Story = { name: 'Many problems', args: { data: paretoMany } }
export const NoProblems: Story = { name: 'No problems', args: { data: paretoEmpty } }
