import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StoryFrame from '../_story/StoryFrame.vue'
import { guideParameters, guideRender } from '../../stories/docs/guide'
import KpiTile from './KpiTile.vue'
import StatTile from './StatTile.vue'
import FactCard from './FactCard.vue'
import CycleRunCard from './CycleRunCard.vue'
import AttentionCountCard from './AttentionCountCard.vue'
import SpeedGauge from '../data-viz/SpeedGauge.vue'

const meta: Meta = { title: 'Components/Card' }
export default meta
type Story = StoryObj

// Primary KPI: larger value, feedback only through the Status band. One story per state.
const kpiStory = (bandStatus: string, value: string, bandText: string): Story => ({
  render: () => ({
    components: { StoryFrame, KpiTile },
    setup: () => ({ bandStatus, value, bandText }),
    template: `<StoryFrame :width="932">
      <KpiTile title="Cases produced this run" subtitle="466DHR GOLD PACKS 11 OZ 12 CS" :value="value" unit="of 22,900" :band-status="bandStatus" :band-text="bandText" />
    </StoryFrame>`,
  }),
})
export const KpiTilePositive: Story = { name: 'KPI tile, large, positive', ...kpiStory('positive', '19,230', '6 ahead of plan') }
export const KpiTileWarning: Story = { name: 'KPI tile, large, warning', ...kpiStory('warning', '19,130', '100 behind plan') }
export const KpiTileNegative: Story = { name: 'KPI tile, large, negative', ...kpiStory('negative', '18,970', '260 behind plan') }

// `visual` slot and hidden title: a graphic to the left of the value (Run speed's gauge). The tile keeps its frame and Status band.
export const KpiTileSlot: Story = {
  name: 'KPI tile, large, with a visual',
  render: () => ({
    components: { StoryFrame, KpiTile, SpeedGauge },
    template: `<StoryFrame :width="1100">
      <KpiTile title="Speed" title-hidden value-role="secondary" value="97.5" unit="/min" band-status="positive" band-text="Now: 23.5/min above pace" style="height: 400px">
        <template #visual><SpeedGauge :value="97.5" :max="130" :marker="74" status="positive" label="Speed 97.5 per minute, pace 74" /></template>
        <template #detail><span style="font: var(--rz-tv-type-body); color: var(--rz-color-text-secondary)">Pace <b style="font: var(--rz-tv-type-body-strong); color: var(--rz-color-text-primary)">74/min</b></span></template>
      </KpiTile>
    </StoryFrame>`,
  }),
}

// Secondary KPI: smaller value, feedback only through the Status line in the footer.
export const Stat: Story = {
  name: 'Stat tile',
  render: () => ({
    components: { StoryFrame, StatTile },
    template: `<StoryFrame>
      <div style="display: grid; grid-template-columns: repeat(3, 430px); gap: 24px">
        <StatTile title="Estimated finish" value="4:42" unit="AM" subtitle="8h 22m left" status="positive" status-text="On schedule" />
        <StatTile title="Estimated finish" value="4:56" unit="AM" subtitle="8h 36m left" status="warning" status-text="14m late" />
        <StatTile title="Estimated finish" value="5:17" unit="AM" subtitle="8h 57m left" status="negative" status-text="35m late" />
      </div>
      <div style="display: grid; grid-template-columns: repeat(3, 430px); gap: 24px">
        <StatTile title="Estimated finish" value="4:42" unit="AM" subtitle="8h 22m left" :show-status="false" />
        <StatTile title="Average crew" value="6.2" unit="people" :show-status="false" />
      </div>
    </StoryFrame>`,
  }),
}

// Fact card: secondary facts as one group next to a hero tile. Status only when a fact needs attention.
export const Facts: Story = {
  name: 'Fact card',
  render: () => ({
    components: { StoryFrame, FactCard },
    setup: () => ({
      facts: [
        { label: 'OEE', value: '66.2%', detail: 'Target 80%', status: 'negative', statusLabel: 'Below target' },
        { label: 'Cycle time', value: '2:11', detail: '27.5 units/h' },
        { label: 'Quality', value: '93.4%', detail: '11 reworked' },
      ],
    }),
    template: `<StoryFrame :width="560"><FactCard :facts="facts" style="height: 380px" /></StoryFrame>`,
  }),
}

// Fact card, detail below: the context always on its own line, in a 448 px card.
export const FactsDetailBelow: Story = {
  name: 'Fact card, detail below',
  render: () => ({
    components: { StoryFrame, FactCard },
    setup: () => ({
      facts: [
        { label: 'Cycle time', value: '10:42 min', detail: '5.6 units/h' },
        { label: 'Quality', value: '98.5%', detail: '1 reworked' },
      ],
    }),
    template: `<StoryFrame :width="448"><FactCard :facts="facts" detail-below style="height: 380px" /></StoryFrame>`,
  }),
}

// Fact card, list layout: a card wider than its content (Run speed). Label left, values on one column.
export const FactsList: Story = {
  name: 'Fact card, list',
  render: () => ({
    components: { StoryFrame, FactCard },
    setup: () => ({
      facts: [
        { label: 'Started', value: '5:29 PM' },
        { label: 'Run average', value: '96/min' },
        { label: 'Planned rate', value: '100/min', detail: 'On schedule 66.1/min' },
        { label: 'Unplanned downtime', value: '1m' },
      ],
    }),
    template: `<StoryFrame :width="908"><FactCard :facts="facts" layout="list" style="height: 424px" /></StoryFrame>`,
  }),
}

// Guidelines for the Docs page (see the .mdx next to this file). Hidden from the sidebar.
export const KpiTileGuide: StoryObj = {
  name: 'KPI tile, large guidelines',
  tags: ['!dev', 'guide'],
  parameters: guideParameters,
  render: guideRender('kpi-tile'),
}
export const StatTileGuide: StoryObj = {
  name: 'Stat tile guidelines',
  tags: ['!dev', 'guide'],
  parameters: guideParameters,
  render: guideRender('stat-tile'),
}

// Cycle run card: the run header of Run (Fast Cycles) and Cycles. Three variants.
const lots = { singular: 'lot', plural: 'lots' }
export const CycleRunCardWithin: Story = {
  name: 'Cycle run card, within target',
  render: () => ({
    components: { StoryFrame, CycleRunCard },
    template: `<StoryFrame :width="1840">
      <CycleRunCard product="Buttery pecan mix" code="BPM-340" :completed="91" :planned="120" :unit="{ singular: 'batch', plural: 'batches' }" average="3m 24s" target="3m 30s" />
    </StoryFrame>`,
  }),
}
export const CycleRunCardOver: Story = {
  name: 'Cycle run card, average over target',
  render: () => ({
    components: { StoryFrame, CycleRunCard },
    template: `<StoryFrame :width="1840">
      <div style="display: grid; gap: 24px">
        <CycleRunCard product="Buttery pecan mix" code="BPM-340" :completed="82" :planned="120" :unit="{ singular: 'batch', plural: 'batches' }" average="3m 12s" target="2m 38s" average-status="negative" average-status-label="Overrun, past the grace period" />
        <CycleRunCard product="Buttery pecan mix" code="BPM-340" :completed="82" :planned="120" :unit="{ singular: 'batch', plural: 'batches' }" average="2m 50s" target="2m 38s" average-status="warning" average-status-label="Overrun, within the grace period" />
      </div>
    </StoryFrame>`,
  }),
}
export const CycleRunCardStrip: Story = {
  name: 'Cycle run card, strip (group row, no progress)',
  render: () => ({
    components: { StoryFrame, CycleRunCard },
    template: `<StoryFrame :width="1840">
      <div style="display: grid; gap: 24px">
        <CycleRunCard strip product="Buttery pecan mix" code="BPM-340" average="3m 24s" target="3m 30s" />
        <CycleRunCard strip product="Almond cranberry granola clusters, family size" code="ACG-310" average="4m 48s" target="4m 30s" average-status="warning" average-status-label="Overrun, within the grace period" />
      </div>
    </StoryFrame>`,
  }),
}
export const CycleRunCardMinutes: Story = {
  name: 'Cycle run card, minutes and hours with the unit',
  render: () => ({
    components: { StoryFrame, CycleRunCard },
    setup: () => ({ lots }),
    template: `<StoryFrame :width="1840">
      <div style="display: grid; gap: 24px">
        <CycleRunCard product="Salsa Frosties" code="K-24" :completed="8" :planned="50" :unit="lots" average="56m" target="1h" />
        <CycleRunCard product="Salsa Frosties" code="K-24" :completed="0" :planned="50" :unit="lots" :average="null" target="1h 30m" />
      </div>
    </StoryFrame>`,
  }),
}

// Cycle run card with the generic right fact (Operations): clock, "Time left", the value. Complete: the label alone.
export const CycleRunCardFact: Story = {
  name: 'Cycle run card, generic fact (time left)',
  render: () => ({
    components: { StoryFrame, CycleRunCard },
    setup: () => ({ unit: { singular: 'POUCH', plural: 'POUCH' } }),
    template: `<StoryFrame :width="1840">
      <div style="display: grid; gap: 24px">
        <CycleRunCard product="RZ Apple Sauce Pouch 3.2 oz Cinnamon Variety 12 Pack" code="76797" :completed="4210" :planned="12000" :unit="unit" :fact="{ icon: 'schedule', label: 'Time left', value: '7h 5m' }" />
        <CycleRunCard product="RZ Apple Sauce Pouch 3.2 oz Cinnamon Variety 12 Pack" code="76797" :completed="12000" :planned="12000" :unit="unit" :fact="{ label: 'Run complete' }" />
      </div>
    </StoryFrame>`,
  }),
}

// Attention count card: the hero of a queue slide. Band on top, rows with fixed height.
const attentionRows = [
  { label: 'Problems waiting for a reason', count: 7, icon: 'flag' },
  { label: 'Data sheets open', count: 2, icon: 'assignment' },
  { label: 'Maintenance checks open', count: 0, icon: 'build' },
]
export const AttentionCountCardWaiting: Story = {
  name: 'Attention count card, work waiting',
  render: () => ({
    components: { StoryFrame, AttentionCountCard },
    setup: () => ({ attentionRows }),
    template: `<StoryFrame :width="1090">
      <AttentionCountCard title="Waiting for action" :rows="attentionRows" :band="{ status: 'warning', text: '9 items waiting' }" style="height: 656px" />
    </StoryFrame>`,
  }),
}
export const AttentionCountCardNothing: Story = {
  name: 'Attention count card, nothing waiting and fewer rows',
  render: () => ({
    components: { StoryFrame, AttentionCountCard },
    setup: () => ({ attentionRows }),
    template: `<StoryFrame :width="1090">
      <div style="display: grid; gap: 24px">
        <AttentionCountCard title="Waiting for action" :rows="attentionRows.map((r) => ({ ...r, count: 0 }))" :band="{ status: 'positive', text: 'Nothing waiting' }" style="height: 656px" />
        <AttentionCountCard title="Waiting for action" :rows="attentionRows.slice(0, 1)" :band="{ status: 'warning', text: '7 problems waiting' }" style="height: 656px" />
      </div>
    </StoryFrame>`,
  }),
}

// Stat tile with the star level of the shift OEE (status icon override).
export const StatTileStar: Story = {
  name: 'Stat tile, star level (status icon override)',
  render: () => ({
    components: { StoryFrame, StatTile },
    template: `<StoryFrame :width="932">
      <div style="display: grid; gap: 24px">
        <StatTile title="Shift OEE" value="96.0%" status="positive" status-text="Above stretch target" status-icon="star_fill" />
        <StatTile title="Shift OEE" value="84.2%" status="warning" status-text="Below target" />
      </div>
    </StoryFrame>`,
  }),
}
