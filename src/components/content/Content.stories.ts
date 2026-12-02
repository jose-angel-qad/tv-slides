import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StoryFrame from '../_story/StoryFrame.vue'
import NewsItem from './NewsItem.vue'
import PersonTile from './PersonTile.vue'
import marcus from '../../assets/mock/avatars/marcus-johnson.jpg'
import sofia from '../../assets/mock/avatars/sofia-ramirez-ortega.jpg'
import kevinSmall from '../../assets/mock/avatars/kevin-oconnor-small.jpg'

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

// Person tile: grid cards (md), the highlighted grid card (current, soft tint) and the large card (xl,
// strong tint): a 4:5 portrait when the photo allows it, a rounded square for a small photo.
export const Person: StoryObj = {
  name: 'Person tile',
  render: () => ({
    components: { StoryFrame, PersonTile },
    setup: () => ({ marcus, sofia, kevinSmall }),
    template: `<StoryFrame>
      <div style="display: grid; grid-template-columns: repeat(4, 360px); grid-auto-rows: 248px; gap: 24px">
        <PersonTile name="Marcus Johnson" :photo="marcus" />
        <PersonTile name="Sofía Ramírez Ortega" :photo="sofia" current />
        <PersonTile name="Marcus Johnson" :photo="marcus" title="Line lead, packaging" show-title />
        <PersonTile name="Christopher Montgomery-Whitfield" title="Continuous improvement manager" show-title />
      </div>
      <div style="display: flex; gap: 24px; height: 680px">
        <PersonTile style="width: 560px" name="Sofía Ramírez Ortega" :photo="sofia" title="Quality technician" show-title size="xl" />
        <PersonTile style="width: 560px" name="Kevin O’Connor" :photo="kevinSmall" size="xl" />
        <PersonTile style="width: 560px" name="Daniela Morales" :color-index="6" title="Machine operator" show-title size="xl" />
      </div>
    </StoryFrame>`,
  }),
}
