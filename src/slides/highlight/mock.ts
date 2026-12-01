import type { HighlightData } from './types'
import { buildingPhoto, landscapePhoto, longText, pdfFile } from '../_shared/attachmentMock'

export const highlightImage: HighlightData = { attachment: buildingPhoto, text: 'Santo Domingo' }

export const highlightImageLongText: HighlightData = { attachment: buildingPhoto, text: longText }

export const highlightInherited: HighlightData = {
  attachment: landscapePhoto,
  text: 'Hello from the lake plant',
  inheritedFrom: 'Nestle Water',
}

export const highlightPdf: HighlightData = { attachment: pdfFile(5), text: 'Safety bulletin for December. Read it before your next shift.' }

export const highlightPdfLongText: HighlightData = { attachment: pdfFile(5), text: longText }

export const highlightEmpty: HighlightData = {}

export const highlightLoading: HighlightData = { loading: true }
