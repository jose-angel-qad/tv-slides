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
import CycleHistoryCells from './CycleHistoryCells.vue'
import CycleBars from './CycleBars.vue'
import CurrentCycleText from './CurrentCycleText.vue'
import { formatCycleTime } from '../../slides/_shared/cycleTiming'
import ProblemMarker from './ProblemMarker.vue'
import BarCell from './BarCell.vue'
import CycleTargetGuides from './CycleTargetGuides.vue'
import { cycleScaleMax } from './chartGeometry'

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

// Per-hour targets (step line, broken at an hour with no target), value cap and an empty hour (OEE).
const oee = [86.2, 88.7, 79.4, 91.3, 104.6, 85.4, 138.2, 83.1, 71.8, 0].map((value, i) => ({ hour: at(6 + i), value, empty: i === 3 }))
const oeeTargets = [85, 85, 85, null, 80, 80, 80, 80, 80, 80]
const pct = (n: number) => `${n.toFixed(1)}%`
export const HourlyStepTarget: StoryObj = {
  name: 'Hourly bar chart, per-hour target',
  render: () => ({
    components: { StoryFrame, HourlyBarChart },
    setup: () => ({ oee, oeeTargets, pct }),
    template: `<StoryFrame>
      <HourlyBarChart :points="oee" :targets="oeeTargets" :value-cap="120" :grid-values="[50, 100]" :format="pct" :tick-format="(n) => n + '%'" :current-index="8" :width="1792" :height="420" />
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
        <ChartLegendItem type="category" swatch-color="var(--rz-color-status-negative-content)" label="Availability" />
        <ChartLegendItem type="marker" shape="asterisk" label="Planned" />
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

// Line chart with a stepped reference line: one dashed segment per run (`from`, `to`), the earlier one with a start label.
const perMin = Array.from({ length: 120 }, (_, i) => (i >= 70 && i < 74 ? 0 : [8, 7, 8, 9, 8, 8, 7, 8][i % 8]))
const minutes = perMin.map((value, i) => ({ t: new Date(t0 + i * 60_000), value }))
export const LineRanges: StoryObj = {
  name: 'Line chart, reference line per range',
  render: () => ({
    components: { StoryFrame, LineChart },
    setup: () => ({
      minutes,
      lines: [
        { value: 8, label: '', from: 0, to: 79, startLabel: '8' },
        { value: 7.5, label: 'Planned rate', from: 80, to: 119 },
      ],
      bands: [{ from: 70, to: 73, status: 'negative', label: 'Stop 4m' }],
      f: (n: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n),
    }),
    template: `<StoryFrame><LineChart :points="minutes" :lines="lines" :bands="bands" :format="f" area :tick-step="2" :width="1792" :height="400" /></StoryFrame>`,
  }),
}

// Two stacked charts with one plot width: the lower one has no reference lines, so `labelWidth` reserves the same right margin (X-bar over Range).
const rangeSeries = [4.1, 3.6, 4.8, 3.9, 4.4, 5.1, 3.7, 4.2, 4.6, 3.8, 4.5, 4.0].map((value, i) => ({ t: new Date(t0 + i * 1_800_000), value }))
export const LineSharedWidth: StoryObj = {
  name: 'Line chart, shared plot width (labelWidth)',
  render: () => ({
    components: { StoryFrame, LineChart },
    setup: () => ({ xbar, rangeSeries, f2: (n: number) => n.toFixed(2) }),
    template: `<StoryFrame>
      <LineChart :points="xbar" :lines="[{ value: 12.15, label: 'UCL' }, { value: 12.03, label: 'Center' }, { value: 11.91, label: 'LCL' }]" :zero-based="false" show-points flag-outside :format="f2" :label-width="136" :width="1792" :height="320" />
      <LineChart :points="rangeSeries" show-points :format="f2" :label-width="136" :width="1792" :height="320" />
    </StoryFrame>`,
  }),
}

// Line chart, control chart finish (X-Bar R): spec lines pinned at the edge, inline labels, latest dot, one flag, a gap.
const cc = [57.4, 58.6, 56.9, 57.8, 59.1, 58.2, 56.5, 57.3, 58.9, 57.6, 56.8, 58.4].map((value, i) => ({ t: new Date(t0 + i * 1_800_000), value }))
const ccRange = [null, 3.6, 4.8, 3.9, 4.4, 5.1, 3.7, 4.2, 4.6, 3.8, 4.5, 4.0].map((value, i) => ({ t: new Date(t0 + i * 1_800_000), value }))
export const LineControl: StoryObj = {
  name: 'Line chart, control chart (spec pinned, latest dot, gap)',
  render: () => ({
    components: { StoryFrame, LineChart },
    setup: () => ({
      cc,
      ccRange,
      lines: [
        { value: 62.59, label: 'UCL' },
        { value: 53.28, label: 'LCL' },
        { value: 58.2, label: 'Target', emphasis: true },
        { value: 69.84, label: 'USL', variant: 'spec' },
        { value: 46.56, label: 'LSL', variant: 'spec' },
      ],
      f2: (n: number) => n.toFixed(2),
    }),
    template: `<StoryFrame>
      <LineChart :points="cc" :lines="lines" :zero-based="false" show-points mark-latest inline-labels :y-ticks="false" :flag-indexes="[]" :format="f2" :label-width="240" :label-gap="40" :width="1792" :height="340" />
      <LineChart :points="ccRange" show-points mark-latest :format="f2" :label-width="240" :label-gap="40" :width="1792" :height="260" />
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

// Bar list, behind variant (Top problems): the bar is the label's background, the count before the name, the value
// outside. Long names wrap, a tiny value keeps a stub, a zero value draws no bar.
const behindRows = [
  { id: '1', prefix: '9 ×', label: 'Waiting for materials', value: 247, valueText: '4m', marker: { shape: 'circle', color: 'var(--rz-color-status-negative-content)' } },
  { id: '2', prefix: '6 ×', label: 'Connector does not seat on the first try', value: 142, valueText: '2m', marker: { shape: 'asterisk', color: 'var(--rz-color-status-warning-content)' } },
  { id: '3', prefix: '2 ×', label: 'Torque tool fault', value: 96, valueText: '2m', marker: { shape: 'circle', color: 'var(--rz-color-data-neutral)' } },
  { id: '4', prefix: '1 ×', label: 'Label jam', value: 20, valueText: '<1m', marker: { shape: 'circle' } },
  { id: '5', prefix: '1 ×', label: 'Scanner reset', value: 0, valueText: '0m', marker: { shape: 'circle', color: 'var(--rz-color-text-primary)' } },
]
export const BarsBehind: StoryObj = {
  name: 'Bar list, behind',
  render: () => ({
    components: { StoryFrame, BarList },
    setup: () => ({ behindRows }),
    template: `<StoryFrame :width="605"><BarList variant="behind" :rows="behindRows" /></StoryFrame>`,
  }),
}

// Problem marker: circle (unplanned) and asterisk (planned) in the four type colors and with no type.
export const Markers: StoryObj = {
  name: 'Problem marker',
  render: () => ({
    components: { StoryFrame, ProblemMarker },
    template: `<StoryFrame :width="600"><div style="display: flex; gap: 24px; align-items: center">
      <ProblemMarker color="var(--rz-color-status-negative-content)" /><ProblemMarker color="var(--rz-color-status-warning-content)" /><ProblemMarker color="var(--rz-color-data-neutral)" /><ProblemMarker color="var(--rz-color-text-primary)" /><ProblemMarker />
      <ProblemMarker shape="asterisk" color="var(--rz-color-status-negative-content)" /><ProblemMarker shape="asterisk" color="var(--rz-color-status-warning-content)" /><ProblemMarker shape="asterisk" color="var(--rz-color-data-neutral)" /><ProblemMarker shape="asterisk" color="var(--rz-color-text-primary)" /><ProblemMarker shape="asterisk" />
    </div></StoryFrame>`,
  }),
}

// Bar cell: one bar and its value inside a table cell, three rows on one shared scale (largest, middle, short stub).
export const BarCellStory: StoryObj = {
  name: 'Bar cell',
  render: () => ({
    components: { StoryFrame, BarCell },
    template: `<StoryFrame :width="900"><div style="display: flex; flex-direction: column; gap: 24px">
      <BarCell :value="905" :max="905" number="905" unit="cases" time="1h 5m" /><BarCell :value="380" :max="905" number="380" unit="cases" time="27m" /><BarCell :value="12" :max="905" number="12" unit="cases" /><BarCell :value="0" :max="905" number="130" unit="cases" time="22m" muted />
    </div></StoryFrame>`,
  }),
}

// Step flow chart: stations in process order with their completed count, and the WIP between them in
// fixed-size nodes on one shared connector. High and Low alerts come from the location thresholds.
const flowBalanced = [
  { id: 'a', name: 'Framing', sequenceOrder: 1, stepsCompleted: 42 },
  { id: 'b', name: 'Welding', sequenceOrder: 2, stepsCompleted: 39, incomingWip: 3 },
  { id: 'c', name: 'Wiring', sequenceOrder: 3, stepsCompleted: 35, incomingWip: 4 },
  { id: 'd', name: 'Testing', sequenceOrder: 4, stepsCompleted: 32, incomingWip: 3 },
  { id: 'e', name: 'Packaging', sequenceOrder: 5, stepsCompleted: 29, incomingWip: 3 },
]
const flowPileUp = [
  { id: 'a', name: 'Framing', sequenceOrder: 1, stepsCompleted: 38 },
  { id: 'b', name: 'Welding', sequenceOrder: 2, stepsCompleted: 35, incomingWip: 3 },
  { id: 'c', name: 'Wiring', sequenceOrder: 3, stepsCompleted: 23, incomingWip: 12 },
  { id: 'd', name: 'Testing', sequenceOrder: 4, stepsCompleted: 23, incomingWip: 0 },
  { id: 'e', name: 'Packaging', sequenceOrder: 5, stepsCompleted: 19, incomingWip: 4 },
]
export const StepFlow: StoryObj = {
  name: 'Step flow chart',
  render: () => ({
    components: { StoryFrame, StepFlowChart },
    setup: () => ({ flowBalanced, flowPileUp }),
    template: `<StoryFrame :width="1760"><div style="display: flex; flex-direction: column; gap: 40px">
      <div style="height: 684px; display: flex"><StepFlowChart :steps="flowBalanced" :lower-wip-warning="2" :upper-wip-warning="5" /></div>
      <div style="height: 684px; display: flex"><StepFlowChart :steps="flowPileUp" :lower-wip-warning="2" :upper-wip-warning="5" /></div>
    </div></StoryFrame>`,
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

// Cycle bars: the cases of one run on the shared scale (T 60m, grace 10m): within, just under the line, overrun, past
// grace, a clamped bar, the two message bands and a run without a target. The guides draw the target line and the
// zones once, through all rows.
const cycleElapsed = [38, 57, 64, 77, 21, 135]
const cycleMax = cycleScaleMax(60, 10)
const noTargetMax = cycleScaleMax(null, 0, [38])
const rowBox = 'position: relative; display: flex; padding: 20px 24px'
export const Cycles: StoryObj = {
  name: 'Cycle bars',
  render: () => ({
    components: { StoryFrame, CycleBars, CycleTargetGuides },
    setup: () => ({ cycleElapsed, cycleMax, noTargetMax, rowBox }),
    template: `<StoryFrame :width="1100">
      <div style="position: relative; display: flex; flex-direction: column; border: 1px solid var(--rz-color-border-subtle); border-radius: var(--rz-radius-lg); background: var(--rz-gradient-surface-default); overflow: hidden">
        <div style="position: absolute; inset: 0 24px"><CycleTargetGuides part="zone" :target="60" :grace="10" :max="cycleMax" style="--layer-pad-r: 24px" /></div>
        <div v-for="(e, i) in cycleElapsed" :key="i" :style="rowBox">
          <CycleBars :elapsed="e" :target="60" :grace="10" :max="cycleMax" />
        </div>
        <div :style="rowBox"><CycleBars :max="cycleMax" :message="{ text: 'Rejected cycle (scrap)', status: 'negative', icon: 'delete_fill' }" /></div>
        <div :style="rowBox"><CycleBars :max="cycleMax" :message="{ text: 'No product assigned', status: 'warning', icon: 'block_fill' }" /></div>
        <div :style="rowBox"><CycleBars :elapsed="38" :max="noTargetMax" /></div>
        <div style="position: absolute; inset: 0 24px"><CycleTargetGuides part="line" :target="60" :grace="10" :max="cycleMax" /></div>
      </div>
    </StoryFrame>`,
  }),
}

// Cycle target guides: the zones (underlay) and the dashed target line (overlay) alone, over empty rows.
export const CycleGuides: StoryObj = {
  name: 'Cycle target guides',
  render: () => ({
    components: { StoryFrame, CycleTargetGuides },
    setup: () => ({ cycleMax }),
    template: `<StoryFrame :width="1100">
      <div style="position: relative; height: 360px; border: 1px solid var(--rz-color-border-subtle); border-radius: var(--rz-radius-lg); background: var(--rz-gradient-surface-default); overflow: hidden">
        <div style="position: absolute; inset: 0 24px"><CycleTargetGuides part="zone" :target="60" :grace="10" :max="cycleMax" style="--layer-pad-r: 24px" /></div>
        <div style="position: absolute; inset: 0 24px"><CycleTargetGuides part="line" :target="60" :grace="10" :max="cycleMax" /></div>
      </div>
    </StoryFrame>`,
  }),
}

// Cycle history cells: the last finished cycles of one asset, oldest at the left.
export const CycleHistory: StoryObj = {
  name: 'Cycle history cells',
  render: () => ({
    components: { StoryFrame, CycleHistoryCells },
    setup: () => ({
      full: ['within', 'within', 'overrun', 'within', 'within', 'within', 'past-grace', 'within', 'within', 'overrun', 'within', 'within'],
      few: ['within', 'overrun', 'within', 'within'],
      mixed: ['past-grace', 'past-grace', 'overrun', 'within', 'overrun', 'past-grace', 'within', 'within', 'overrun', 'within', 'past-grace', 'within'],
    }),
    template: `<StoryFrame :width="700">
      <div style="display: grid; gap: 32px">
        <CycleHistoryCells :cycles="full" label="Last 12 cycles, 10 within target" />
        <CycleHistoryCells :cycles="few" label="Last 4 cycles" />
        <CycleHistoryCells :cycles="mixed" label="Last 12 cycles, mixed" />
      </div>
    </StoryFrame>`,
  }),
}

// Current cycle text: the Current cycle column of Run and Shift (Fast Cycles), text only. T 3m 30s, grace 30 s.
export const CurrentCycleTextStates: StoryObj = {
  name: 'Current cycle text, states',
  render: () => ({
    components: { StoryFrame, CurrentCycleText },
    setup: () => ({ formatCycleTime }),
    template: `<StoryFrame>
      <div style="display: grid; gap: 24px; width: 400px">
        <CurrentCycleText :elapsed="132" :target="210" :grace="30" :format="formatCycleTime" />
        <CurrentCycleText :elapsed="221" :target="210" :grace="30" :format="formatCycleTime" />
        <CurrentCycleText :elapsed="760" :target="158" :grace="30" :format="formatCycleTime" />
        <CurrentCycleText :elapsed="48" :format="formatCycleTime" />
        <CurrentCycleText :format="formatCycleTime" :muted="{ text: 'No cycle running', icon: 'pause_fill' }" />
        <CurrentCycleText :format="formatCycleTime" :muted="{ text: 'No product assigned', icon: 'block_fill' }" />
      </div>
    </StoryFrame>`,
  }),
}
