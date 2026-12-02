import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Welcome from './Welcome.vue'
import { slideRender } from '../_shared/slideStory'
import {
  welcomeEmpty,
  welcomeFourteen,
  welcomeFourteenLater,
  welcomeLoading,
  welcomeNine,
  welcomeOne,
  welcomeSix,
  welcomeThree,
} from './mock'
import type { WelcomeData } from './types'

// Welcome (Other): users created this week in a location, site or organization.
// Status: Pending approval (round 2). Content container: no positive or negative state.
// Header: "Welcome to <location> this week!". Base case: nine new users (full 3 x 3 grid and the
// highlighted user). Every other story is an edge case. Design plan in Welcome.vue.
const meta: Meta<{ data: WelcomeData }> = {
  title: 'Slides/Other/Welcome',
  ...slideRender<WelcomeData>(Welcome, 'Welcome', (d) => `to ${d.location} this week!`),
}
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Default, nine new users', args: { data: welcomeNine } }
export const One: Story = { name: 'Edge case, one new user', args: { data: welcomeOne } }
export const Three: Story = { name: 'Edge case, three new users', args: { data: welcomeThree } }
export const Six: Story = { name: 'Edge case, six new users', args: { data: welcomeSix } }
export const Fourteen: Story = { name: 'Edge case, more than nine (grid cut at the bottom)', args: { data: welcomeFourteen } }
export const FourteenLater: Story = { name: 'Edge case, more than nine (grid scrolled)', args: { data: welcomeFourteenLater } }
export const Empty: Story = { name: 'Edge case, no new users', args: { data: welcomeEmpty } }
export const Loading: Story = { name: 'Edge case, loading', args: { data: welcomeLoading } }
