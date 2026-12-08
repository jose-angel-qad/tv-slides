import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DiscreteStation from './DiscreteStation.vue'
import TvShell from '../../components/shell/TvShell.vue'
import { shellFooter, shellHeader } from '../../components/shell/mock'
import { storyGlobals } from '../../components/_story/storyGlobals'
import { computed } from 'vue'
import { discreteStationManyProblems, discreteStationOnTime, discreteStationOverStepTime } from './mock'
import type { DiscreteStationData } from './types'

// Discrete station (Single location). Status: pending approval (round 3, first pass).
// Key question: is this station keeping pace? Hero: the step timer with the station state in the Status
// band; Fact card with steps, average step time against target and quality; steps per hour; top problems.
// Plan in DiscreteStation.vue. The shell clock follows the data's `now`.
const meta: Meta<{ data: DiscreteStationData }> = {
  title: 'Slides/Single location/Discrete station',
  render: (args) => ({
    components: { DiscreteStation, TvShell },
    setup: () => ({
      args,
      header: computed(() => ({ ...shellHeader, slideType: 'Discrete station', location: `${args.data.station}, ${args.data.location}`, now: args.data.now })),
      footer: computed(() => ({ ...shellFooter, tone: storyGlobals.footerTone })),
    }),
    template: '<TvShell :header="header" :footer="footer"><DiscreteStation :data="args.data" /></TvShell>',
  }),
}
export default meta
type Story = StoryObj<typeof meta>

/** Base: the step is within its target time. */
export const OnTime: Story = { name: 'On time', args: { data: discreteStationOnTime } }
/** Over step time beyond grace, long names, slow average, quality not tracked, hours at 0. */
export const OverStepTime: Story = { name: 'Over step time', args: { data: discreteStationOverStepTime } }
/** Five problems of mixed types and planned flags: three shown, "+2 more". */
export const ManyProblems: Story = { name: 'Many problems', args: { data: discreteStationManyProblems } }
