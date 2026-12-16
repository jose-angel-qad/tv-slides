import { computed } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RunFastCycles from './RunFastCycles.vue'
import TvShell from '../../components/shell/TvShell.vue'
import { shellFooter, shellHeader } from '../../components/shell/mock'
import { storyGlobals } from '../../components/_story/storyGlobals'
import { runFastCyclesNegative, runFastCyclesPositive } from './mock'
import type { RunFastCyclesData } from './types'

// LOCAL ONLY: the secondary option of Run (Fast Cycles) (Current cycle with bars, target line and zones). This file is
// excluded from the published Storybook (.storybook/main.ts, STORYBOOK_PUBLISH=1 skips *.local.stories.ts), so it shows
// in `npm run storybook` only. Same title as the main stories, so it groups with them.
const meta: Meta<{ data: RunFastCyclesData }> = { title: 'Slides/Single location/Run (Fast Cycles)' }
export default meta
type Story = StoryObj<typeof meta>

// The alternative needs the extra prop, so it renders the slide itself (same shell as slideRender).
const alternativeRender = (data: RunFastCyclesData) => () => ({
  components: { RunFastCycles, TvShell },
  setup: () => ({
    data,
    header: computed(() => ({ ...shellHeader, slideType: 'Run (Fast Cycles)', location: data.location })),
    footer: computed(() => ({ ...shellFooter, tone: storyGlobals.footerTone })),
  }),
  template: '<TvShell :header="header" :footer="footer"><RunFastCycles :data="data" current-cycle-view="bars" /></TvShell>',
})
export const AlternativeBarsPositive: Story = { name: 'Alternative with bars, Positive', render: alternativeRender(runFastCyclesPositive) }
export const AlternativeBarsNegative: Story = { name: 'Alternative with bars, Negative', render: alternativeRender(runFastCyclesNegative) }
