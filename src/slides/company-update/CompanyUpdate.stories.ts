import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CompanyUpdate from './CompanyUpdate.vue'
import { slideRender } from '../_shared/slideStory'
import { companyUpdateEmpty, companyUpdateLandscape, companyUpdateLoading, companyUpdatePdf, companyUpdatePortrait } from './mock'
import type { CompanyUpdateData } from './types'

// Company update (Other): an image or PDF from the company. Status: Pending approval (round 2).
// Same layout as Highlight, without text. Content container: no positive or negative state.
const meta: Meta<{ data: CompanyUpdateData }> = {
  title: 'Slides/Other/Company update',
  ...slideRender<CompanyUpdateData>(CompanyUpdate, 'Company update', () => ''),
}
export default meta
type Story = StoryObj<typeof meta>

export const Landscape: Story = { name: 'Image, landscape', args: { data: companyUpdateLandscape } }
export const Portrait: Story = { name: 'Image, portrait', args: { data: companyUpdatePortrait } }
export const Pdf: Story = { name: 'PDF attached', args: { data: companyUpdatePdf } }
export const Empty: Story = { name: 'Empty state', args: { data: companyUpdateEmpty } }
export const Loading: Story = { args: { data: companyUpdateLoading } }
