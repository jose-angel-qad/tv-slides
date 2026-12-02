import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StoryFrame from '../_story/StoryFrame.vue'
import NewsItem from './NewsItem.vue'

const meta: Meta = { title: 'Components/Content' }
export default meta

// News item: a compact log row. Type (icon and word), the message with its line breaks, the time at the right.
export const News: StoryObj = {
  name: 'News item',
  render: () => ({
    components: { StoryFrame, NewsItem },
    template: `<StoryFrame :width="1400">
      <NewsItem type="alert" time="2:40 PM" text="Metal detector on Line 3 rejected 4 packs in a row. Line 3 is on hold until Quality checks the last 30 minutes of product." />
      <NewsItem type="high-five" time="2:05 PM" text="Great changeover on Line 3 today: done in 18 minutes, 7 under target." />
      <NewsItem type="good-catch" time="1:20 PM" :text="'Emily spotted a loose guard on the case packer before startup.\\nMaintenance fixed it in 10 minutes.'" />
      <NewsItem type="rally-cry" time="Yesterday, 10:56 PM" text="Let’s close the week at 95% OEE. Every minute of uptime counts!" />
    </StoryFrame>`,
  }),
}
