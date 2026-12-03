import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StoryFrame from '../_story/StoryFrame.vue'
import { guideParameters, guideRender } from '../../stories/docs/guide'
import HourlyBarChart from './HourlyBarChart.vue'
import ChartLegendItem from './ChartLegendItem.vue'
import LineChart from './LineChart.vue'
import BarList from './BarList.vue'
import StepFlowChart from './StepFlowChart.vue'
import MiniHourlyBars from './MiniHourlyBars.vue'
import SpeedGauge from './SpeedGauge.vue'
import RaceTrack from './RaceTrack.vue'
import RaceCar from './RaceCar.vue'

const meta: Meta = { title: 'Components/Data viz' }
export default meta

const at = (h: number) => new Date(2026, 10, 18, h)
const points = [453, 459, 433, 425, 402, 439, 454, 408, 446, 154].map((value, i) => ({ hour: at(11 + i), value }))

export const Hourly: StoryObj = {
  name: 'Hourly bar chart',
  render: () => ({
    components: { StoryFrame, HourlyBarChart },
    setup: () => ({ points }),
    template: `<StoryFrame>
      <HourlyBarChart :points="points" :target="440" :current-index="9" :width="1792" :height="420" />
    </StoryFrame>`,
  }),
}

// Edge cases: target on a gridline (its axis label is hidden), thousands per hour, target near zero.
const big = [4850, 5120, 4410, 4990, 5230, 3980, 5060, 4720, 5010, 1640].map((value, i) => ({ hour: at(11 + i), value }))
const low = [120, 95, 140, 60, 180, 130, 110, 150, 125, 40].map((value, i) => ({ hour: at(11 + i), value }))

export const HourlyEdgeCases: StoryObj = {
  name: 'Hourly bar chart, edge cases',
  render: () => ({
    components: { StoryFrame, HourlyBarChart },
    setup: () => ({ points, big, low }),
    template: `<StoryFrame>
      <HourlyBarChart :points="points" :target="300" :current-index="9" :width="1792" :height="300" />
      <HourlyBarChart :points="big" :target="5000" :current-index="9" :width="1792" :height="300" />
      <HourlyBarChart :points="low" :target="20" :current-index="9" :width="1792" :height="300" />
    </StoryFrame>`,
  }),
}

export const Legend: StoryObj = {
  name: 'Chart legend item',
  render: () => ({
    components: { StoryFrame, ChartLegendItem },
    template: `<StoryFrame>
      <ul style="display: flex; gap: 32px; margin: 0; padding: 0; list-style: none">
        <ChartLegendItem type="on-target" label="On target" />
        <ChartLegendItem type="below-target" label="Below target" />
        <ChartLegendItem type="in-progress" label="In progress" />
        <ChartLegendItem type="target" label="Target" />
      </ul>
    </StoryFrame>`,
  }),
}

// Guidelines for the Docs page (see the .mdx next to this file). Hidden from the sidebar.
export const HourlyBarGuide: StoryObj = {
  name: 'Hourly bar chart guidelines',
  tags: ['!dev', 'guide'],
  parameters: guideParameters,
  render: guideRender('hourly-bar'),
}

// Line chart: count rate with a target, and a control chart with limits and flagged points.
const t0 = new Date(2026, 10, 18, 14).getTime()
const rate = [438, 446, 452, 449, 441, 0, 0, 312, 446, 452, 455, 449, 443, 450, 458, 452, 447, 441, 449].map((value, i) => ({ t: new Date(t0 + i * 1_200_000), value }))
const xbar = [12.02, 12.05, 11.98, 12.01, 12.08, 12.11, 11.96, 12.03, 12.19, 12.04, 11.99, 12.02].map((value, i) => ({ t: new Date(t0 + i * 1_800_000), value }))
export const Line: StoryObj = {
  name: 'Line chart',
  render: () => ({
    components: { StoryFrame, LineChart },
    setup: () => ({ rate, xbar, f2: (n: number) => n.toFixed(2) }),
    template: `<StoryFrame>
      <LineChart :points="rate" :lines="[{ value: 440, label: 'Target' }]" area :width="1792" :height="360" />
      <LineChart :points="xbar" :lines="[{ value: 12.15, label: 'UCL' }, { value: 12.03, label: 'Center' }, { value: 11.91, label: 'LCL' }]" :zero-based="false" show-points flag-outside :format="f2" :width="1792" :height="360" />
    </StoryFrame>`,
  }),
}

// Bar list: ranked rows on one shared scale, value outside the bar, status icon on problem rows.
const barRows = [
  { id: '1', label: 'Changeover', detail: 'Planned', value: 48, valueText: '48m' },
  { id: '2', label: 'Filler jam at the capper infeed star wheel', detail: 'Availability', value: 31, valueText: '31m' },
  { id: '3', label: 'Slow running', detail: 'Performance', value: 22, valueText: '22m' },
  { id: '4', label: 'Overrun', detail: 'Kettle 3', value: 18, valueText: '3:10 over', status: 'negative' },
  { id: '5', label: 'Current cycle', detail: 'Kettle 1', value: 12, valueText: '8:40 left', inProgress: true },
]
export const Bars: StoryObj = {
  name: 'Bar list',
  render: () => ({
    components: { StoryFrame, BarList },
    setup: () => ({ barRows }),
    template: `<StoryFrame :width="1400"><BarList :rows="barRows" :target="40" /></StoryFrame>`,
  }),
}

// Step flow chart: steps in process order with labeled WIP; the bottleneck carries the status.
const flow = [
  { id: 'a', name: 'Cut', completed: 148, wipAfter: 5 },
  { id: 'b', name: 'Drill and dowel insertion', completed: 135, wipAfter: 46 },
  { id: 'c', name: 'Assemble', completed: 89, wipAfter: 6 },
  { id: 'd', name: 'Pack', completed: 79 },
]
export const StepFlow: StoryObj = {
  name: 'Step flow chart',
  render: () => ({
    components: { StoryFrame, StepFlowChart },
    setup: () => ({ flow }),
    template: `<StoryFrame :width="1400"><div style="height: 420px; display: flex"><StepFlowChart :steps="flow" :wip-limit="20" /></div></StoryFrame>`,
  }),
}

// Mini hourly bars: compact bars for a table cell or a location card, always with a text summary.
export const MiniBars: StoryObj = {
  name: 'Mini hourly bars',
  render: () => ({
    components: { StoryFrame, MiniHourlyBars },
    template: `<StoryFrame :width="480">
      <MiniHourlyBars :values="[84, 88, 86, 90, 82, 87, 85, 89, 86, 88, 84, 41]" :target="80" :current-index="11" />
      <MiniHourlyBars :values="[80, 72, 65, 58, 70, 62, 55, 68, 61, 59, 64, 12]" :target="80" :current-index="11" :height="96" />
    </StoryFrame>`,
  }),
}

// Speed gauge: above pace (positive), below pace (negative, red mark on the empty track), over the scale
// (fills the arc, the number keeps the real value) and stopped (speed 0, no fill).
const gaugeBox = 'display: flex; flex-direction: column; width: 640px; height: 300px; padding: 24px; border: 1px solid var(--rz-color-border-subtle); border-radius: var(--rz-radius-lg); background: var(--rz-color-surface-default)'
export const Gauge: StoryObj = {
  name: 'Speed gauge',
  render: () => ({
    components: { StoryFrame, SpeedGauge },
    setup: () => ({ gaugeBox }),
    template: `<StoryFrame>
      <div style="display: flex; gap: 32px; flex-wrap: wrap">
        <div :style="gaugeBox"><SpeedGauge :value="97.5" :max="130" :marker="74" status="positive" label="Speed 97.5 per minute, pace 74" /></div>
        <div :style="gaugeBox"><SpeedGauge :value="61.5" :max="120" :marker="88" status="negative" label="Speed 61.5 per minute, pace 88" /></div>
        <div :style="gaugeBox"><SpeedGauge :value="148.2" :max="130" :marker="74" status="positive" label="Speed 148.2 per minute, pace 74" /></div>
        <div :style="gaugeBox"><SpeedGauge :value="123.4" :max="130" :marker="74" status="positive" label="Speed 123.4 per minute, pace 74" /></div>
        <div :style="gaugeBox"><SpeedGauge :value="200300" :max="325000" :marker="240000" status="negative" label="Speed 200,300 per minute, pace 240,000" /></div>
        <div :style="gaugeBox"><SpeedGauge :value="0" :max="130" :marker="74" status="negative" label="Speed 0 per minute, pace 74" /></div>
        <div :style="gaugeBox"><SpeedGauge :value="66" :max="130" :marker="64" status="positive" label="Speed 66 per minute, pace 64: value and pace near the middle" /></div>
        <div :style="gaugeBox"><SpeedGauge :value="130" :max="130" :marker="126" status="positive" label="Speed 130 per minute, pace 126: at max" /></div>
      </div>
    </StoryFrame>`,
  }),
}

// Race track: ahead, on pace (neutral, cars level), behind, and a complete run (no chip, no time left).
const trackBox = 'display: flex; flex-direction: column; width: 1792px; height: 260px; padding: 24px 40px; border: 1px solid var(--rz-color-border-subtle); border-radius: var(--rz-radius-lg); background: var(--rz-color-surface-default)'
export const Track: StoryObj = {
  name: 'Race track',
  render: () => ({
    components: { StoryFrame, RaceTrack },
    setup: () => ({ trackBox }),
    template: `<StoryFrame>
      <div :style="trackBox"><RaceTrack :value="16392" :max="48000" :pace="12634" status="positive" pill-text="3,758 pouches ahead overall" status-label="Ahead of pace" time-value="7h 7m" started-time="5:29 PM" eta-time="9:36 PM" time-hint="At the current pace of 74/min" label="16,392 of 48,000 pouches. 3,758 pouches ahead. 7h 7m to finish." /></div>
      <div :style="trackBox"><RaceTrack :value="16392" :max="48000" :pace="16340" status="neutral" pill-text="On pace overall" status-label="On pace" time-value="7h 7m" started-time="5:29 PM" eta-time="9:36 PM" time-hint="At the current pace of 74/min" label="16,392 of 48,000 pouches. On pace. 7h 7m to finish." /></div>
      <div :style="trackBox"><RaceTrack :value="16392" :max="48000" :pace="21500" status="negative" pill-text="5,108 pouches behind overall" status-label="Behind pace" time-value="9h 40m" started-time="5:29 PM" eta-time="Tomorrow 12:36 AM" time-hint="At the current pace of 88/min" label="16,392 of 48,000 pouches. 5,108 pouches behind. 9h 40m to finish." /></div>
      <div :style="trackBox"><RaceTrack :value="48000" :max="48000" :pace="47400" status="neutral" status-label="Run complete"  label="48,000 of 48,000 pouches. Run complete." /></div>
    </StoryFrame>`,
  }),
}

// Race car: the actual car in each status (livery from the status color) and the ghost.
export const Car: StoryObj = {
  name: 'Race car',
  render: () => ({
    components: { StoryFrame, RaceCar },
    template: `<StoryFrame>
      <div style="display: flex; gap: 48px; align-items: center">
        <RaceCar variant="actual" status="positive" :size="360" />
        <RaceCar variant="actual" status="neutral" :size="360" />
        <RaceCar variant="actual" status="negative" :size="360" />
        <RaceCar variant="ghost" :size="360" />
      </div>
      <div style="display: flex; gap: 48px; align-items: center">
        <RaceCar variant="actual" status="positive" :size="140" />
        <RaceCar variant="actual" status="neutral" :size="140" />
        <RaceCar variant="actual" status="negative" :size="140" />
        <RaceCar variant="ghost" :size="140" />
      </div>
    </StoryFrame>`,
  }),
}
