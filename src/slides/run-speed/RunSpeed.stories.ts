import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RunSpeed from './RunSpeed.vue'
import { slideRender } from '../_shared/slideStory'
import {
  runSpeedAtFinish, runSpeedAtStart, runSpeedComplete, runSpeedDisagree, runSpeedNegative, runSpeedNoDowntime, runSpeedOnPace,
  runSpeedOverMax, runSpeedOverrun, runSpeedPositive, runSpeedSmall, runSpeedStopped, runSpeedYesterday,
} from './mock'
import type { RunSpeedData } from './types'

// Run speed (Single location). Key question: is the line running fast enough right now, and is the
// run ahead or behind pace? Hero: the Speed gauge against pace (Status band). Fact card with the
// run's facts. Race track card: the actual car against the schedule's ghost car and the finish ETA.
// Design plan in RunSpeed.vue.
// Positive: speed above pace, ahead. Negative: below pace, behind, long names, six-digit counts.
// Disagree: ahead overall but slower than pace now (gauge negative, car positive).
const meta: Meta<{ data: RunSpeedData }> = {
  title: 'Slides/Single location/Run speed',
  ...slideRender<RunSpeedData>(RunSpeed, 'Run speed'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = { args: { data: runSpeedPositive } }
export const Negative: Story = { args: { data: runSpeedNegative } }
export const Disagree: Story = { name: 'Disagree (ahead, slowing)', args: { data: runSpeedDisagree } }
// Handoff scenarios. On pace: both tolerances (neutral car, dash icon; the product would say "0 Behind" in red).
export const OnPace: Story = { name: 'On pace', args: { data: runSpeedOnPace } }
export const RunComplete: Story = { name: 'Run complete', args: { data: runSpeedComplete } }
export const NoDowntime: Story = { name: 'No downtime', args: { data: runSpeedNoDowntime } }
export const ScheduleOverrun: Story = { name: 'Schedule overrun', args: { data: runSpeedOverrun } }
export const OverTheGaugeMax: Story = { name: 'Over the gauge max', args: { data: runSpeedOverMax } }
export const Stopped: Story = { args: { data: runSpeedStopped } }
export const CarAtStart: Story = { name: 'Car at start', args: { data: runSpeedAtStart } }
export const CarAtFinish: Story = { name: 'Car at finish', args: { data: runSpeedAtFinish } }
export const SmallNumbers: Story = { name: 'Very small numbers', args: { data: runSpeedSmall } }
export const StartedYesterday: Story = { name: 'Started yesterday', args: { data: runSpeedYesterday } }
