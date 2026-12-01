import type { Attachment } from '../../components/content/AttachmentView.vue'

export interface CompanyUpdateData {
  /** One image or one PDF, at any aspect ratio. Company update has no text field. */
  attachment?: Attachment
  loading?: boolean
}
