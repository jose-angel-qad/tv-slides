import type { HighlightData } from './types'
import { lotoProcedure, photos, texts } from '../_shared/attachmentMock'

export const highlightImage: HighlightData = { attachment: photos.steelCrew, text: texts.short }

export const highlightImageLongText: HighlightData = { attachment: photos.steelWorker, text: texts.long }

export const highlightInherited: HighlightData = {
  attachment: photos.inspector,
  text: texts.inherited,
  inheritedFrom: 'Northfield Foods, North America',
}

export const highlightPdf: HighlightData = { attachment: lotoProcedure, text: texts.pdf }

export const highlightPdfLongText: HighlightData = { attachment: lotoProcedure, text: texts.long }

export const highlightEmpty: HighlightData = {}

export const highlightLoading: HighlightData = { loading: true }
