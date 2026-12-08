import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { computed } from 'vue'
import DiscreteLocation from './DiscreteLocation.vue'
import TvShell from '../../components/shell/TvShell.vue'
import { shellFooter, shellHeader } from '../../components/shell/mock'
import { storyGlobals } from '../../components/_story/storyGlobals'
import { discreteLocationBelowTarget, discreteLocationOnPace } from './mock'
import type { DiscreteLocationData } from './types'

// Discrete location (Single location). Status: pending approval (round 3, first pass).
// Key question: how many units are finished, and is the line on pace? Hero: units finished with the
// pace (OEE against its target) in the Status band; Fact card with cycle time and quality; hourly
// units chart without a target line. Plan in DiscreteLocation.vue.
// The shell clock follows the data's `now`, so it always sits inside the "Now" hour of the chart.
const meta: Meta<{ data: DiscreteLocationData }> = {
  title: 'Slides/Single location/Discrete location',
  render: (args) => ({
    components: { DiscreteLocation, TvShell },
    setup: () => ({
      args,
      header: computed(() => ({ ...shellHeader, slideType: 'Discrete location', location: args.data.location, now: args.data.now })),
      footer: computed(() => ({ ...shellFooter, tone: storyGlobals.footerTone })),
    }),
    template: '<TvShell :header="header" :footer="footer"><DiscreteLocation :data="args.data" /></TvShell>',
  }),
}
export default meta
type Story = StoryObj<typeof meta>

/** Base: OEE above its target. */
export const OnPace: Story = { name: 'On pace', args: { data: discreteLocationOnPace } }
/** Below the OEE target, long name, one stopped hour. */
export const BelowTarget: Story = { name: 'Below target', args: { data: discreteLocationBelowTarget } }
