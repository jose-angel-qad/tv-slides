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
// Header: "Welcome to <location> this week!". Design plan in Welcome.vue.
const meta: Meta<{ data: WelcomeData }> = {
  title: 'Slides/Other/Welcome',
  ...slideRender<WelcomeData>(Welcome, 'Welcome', (d) => `to ${d.location} this week!`),
}
export default meta
type Story = StoryObj<typeof meta>

export const One: Story = { name: 'One new user', args: { data: welcomeOne } }
export const Three: Story = { name: 'Three new users', args: { data: welcomeThree } }
export const Six: Story = { name: 'Six new users, first highlighted', args: { data: welcomeSix } }
export const Nine: Story = { name: 'Nine new users', args: { data: welcomeNine } }
export const Fourteen: Story = { name: 'Fourteen new users, grid cut at the bottom', args: { data: welcomeFourteen } }
export const FourteenLater: Story = { name: 'Fourteen new users, grid scrolled', args: { data: welcomeFourteenLater } }
export const Empty: Story = { name: 'Empty state', args: { data: welcomeEmpty } }
export const Loading: Story = { args: { data: welcomeLoading } }
