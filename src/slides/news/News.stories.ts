import type { Meta, StoryObj } from '@storybook/vue3-vite'
import News from './News.vue'
import { slideRender } from '../_shared/slideStory'
import { newsDay, newsDayScrolled, newsEmpty, newsFew, newsLoading, newsLong } from './mock'
import type { NewsData } from './types'

// News (Other): today's line log messages sent as Alert, High five, Good catch or Rally cry, newest first.
// Status: Pending approval (round 3). Content container: no positive or negative state.
// Base case first: many messages (last row cut and fading out). The others are edge cases.
// Design plan in News.vue.
const meta: Meta<{ data: NewsData }> = {
  title: 'Slides/Other/News',
  ...slideRender<NewsData>(News, 'News'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Many messages (last row cut)', args: { data: newsDay } }
export const Scrolled: Story = { name: 'Many messages, after the scroll', args: { data: newsDayScrolled } }
export const Few: Story = { name: 'Three messages', args: { data: newsFew } }
export const Long: Story = { name: 'Long messages with line breaks', args: { data: newsLong } }
export const Empty: Story = { name: 'No messages', args: { data: newsEmpty } }
export const Loading: Story = { name: 'Loading', args: { data: newsLoading } }
