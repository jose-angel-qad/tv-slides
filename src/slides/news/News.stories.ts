import type { Meta, StoryObj } from '@storybook/vue3-vite'
import News from './News.vue'
import { slideRender } from '../_shared/slideStory'
import { newsDay, newsDayScrolled, newsEmpty, newsFew, newsLoading, newsLong } from './mock'
import type { NewsData } from './types'

// News (Other): today's line log messages sent as Alert, High five, Good catch or Rally cry, newest first.
// Status: Pending approval (round 3). Content container: no positive or negative state.
// Base case: a normal day, more than fits (last card cut, fades out). Every other story is an edge case.
// Design plan in News.vue.
const meta: Meta<{ data: NewsData }> = {
  title: 'Slides/Other/News',
  ...slideRender<NewsData>(News, 'News'),
}
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Default, a normal day', args: { data: newsDay } }
export const Scrolled: Story = { name: 'Edge case, after the one scroll', args: { data: newsDayScrolled } }
export const Few: Story = { name: 'Edge case, few messages', args: { data: newsFew } }
export const Long: Story = { name: 'Edge case, long messages with line breaks', args: { data: newsLong } }
export const Empty: Story = { name: 'Edge case, no news today', args: { data: newsEmpty } }
export const Loading: Story = { name: 'Edge case, loading', args: { data: newsLoading } }
