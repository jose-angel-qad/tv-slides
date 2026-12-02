import type { Meta, StoryObj } from '@storybook/vue3-vite'
import News from './News.vue'
import { slideRender } from '../_shared/slideStory'
import { newsDay, newsDayScrolled, newsEmpty, newsFew, newsLoading, newsLong } from './mock'
import type { NewsData } from './types'

// News (Other): today's line log messages sent as Alert, High five, Good catch or Rally cry, newest first.
// Status: Pending approval (round 3). Content container: no positive or negative state.
// Base case first: the log with new messages (5 or more, last row cut). 1 to 4 messages show as cards.
// Design plan in News.vue.
const meta: Meta<{ data: NewsData }> = {
  title: 'Slides/Other/News',
  ...slideRender<NewsData>(News, 'News'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Log with new messages', args: { data: newsDay } }
export const Scrolled: Story = { name: 'Log after the scroll', args: { data: newsDayScrolled } }
export const Few: Story = { name: 'Cards for three messages', args: { data: newsFew } }
export const Long: Story = { name: 'Log with long messages', args: { data: newsLong } }
export const Empty: Story = { name: 'No messages today', args: { data: newsEmpty } }
export const Loading: Story = { name: 'Loading', args: { data: newsLoading } }
