import type { Attachment } from '../../components/content/AttachmentView.vue'

export interface HighlightData {
  /** One image or one PDF. A highlight without an attachment shows nothing in the product today. */
  attachment?: Attachment
  /** Free text, any length, no hierarchy. Not shown with a PDF in the current product; shown below it in the redesign. */
  text?: string
  /** Company inherited highlight: the site or organization the location inherits it from. */
  inheritedFrom?: string
  loading?: boolean
}
