import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Highlight from './Highlight.vue'
import { slideRender } from '../_shared/slideStory'
import {
  highlightEmpty,
  highlightImage,
  highlightImageLongText,
  highlightInherited,
  highlightLoading,
  highlightPdf,
  highlightPdfLongText,
} from './mock'
import type { HighlightData } from './types'

// Highlight (Other), including Company inherited highlight. Status: Pending approval (round 2).
// Content container: one image or PDF plus free text. No positive or negative state. Design plan in Highlight.vue.
const meta: Meta<{ data: HighlightData }> = {
  title: 'Slides/Other/Highlight',
  ...slideRender<HighlightData>(Highlight, (d) => (d.inheritedFrom ? 'Company inherited highlight' : 'Highlight'), () => ''),
}
export default meta
type Story = StoryObj<typeof meta>

export const Image: Story = { args: { data: highlightImage } }
export const ImageLongText: Story = { name: 'Image with long text', args: { data: highlightImageLongText } }
export const CompanyInherited: Story = { name: 'Company inherited highlight', args: { data: highlightInherited } }
export const Pdf: Story = { name: 'PDF attached', args: { data: highlightPdf } }
export const PdfLongText: Story = { name: 'PDF attached with long text', args: { data: highlightPdfLongText } }
export const Empty: Story = { name: 'Empty state', args: { data: highlightEmpty } }
export const Loading: Story = { args: { data: highlightLoading } }
