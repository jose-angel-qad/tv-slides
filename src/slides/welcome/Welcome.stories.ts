import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Welcome from './Welcome.vue'
import { slideRender } from '../_shared/slideStory'
import {
  welcomeEmpty,
  welcomeFourteen,
  welcomeFourteenLater,
  welcomeLoading,
  welcomeNoLogo,
  welcomeSmallPhoto,
  welcomeNine,
  welcomeOne,
  welcomeSix,
  welcomeThree,
  welcomeTitles,
} from './mock'
import type { WelcomeData } from './types'

// Welcome (Other): users created this week in a location, site or organization.
// Status: Pending approval (round 2). Content container: no positive or negative state.
// Header: "Welcome to <location> this week!". Base case: Grid with nine new users (full 3 x 3 grid and
// the highlighted user). Every other story is an edge case. Design plan in Welcome.vue.
const meta: Meta<{ data: WelcomeData }> = {
  title: 'Slides/Other/Welcome',
  ...slideRender<WelcomeData>(Welcome, 'Welcome', (d) => `to ${d.location} this week!`),
}
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Grid with nine new users', args: { data: welcomeNine } }
export const One: Story = { name: 'One new user', args: { data: welcomeOne } }
export const Three: Story = { name: 'Three new users side by side', args: { data: welcomeThree } }
export const Six: Story = { name: 'Grid with six new users', args: { data: welcomeSix } }
export const Fourteen: Story = { name: 'Grid with 14 users, next row cut', args: { data: welcomeFourteen } }
export const FourteenLater: Story = { name: 'Grid with 14 users after the scroll', args: { data: welcomeFourteenLater } }
export const Titles: Story = { name: 'Grid with job titles', args: { data: welcomeTitles } }
export const NoLogo: Story = { name: 'Grid without a company logo', args: { data: welcomeNoLogo } }
export const SmallPhoto: Story = { name: 'Highlighted user with a small photo', args: { data: welcomeSmallPhoto } }
export const Empty: Story = { name: 'No new users this week', args: { data: welcomeEmpty } }
export const Loading: Story = { name: 'Loading', args: { data: welcomeLoading } }
