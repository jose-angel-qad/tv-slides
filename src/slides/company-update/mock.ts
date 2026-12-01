import type { CompanyUpdateData } from './types'
import { landscapeNotice, pdfFile, portraitPoster } from '../_shared/attachmentMock'

export const companyUpdateLandscape: CompanyUpdateData = { attachment: landscapeNotice }
export const companyUpdatePortrait: CompanyUpdateData = { attachment: portraitPoster }
export const companyUpdatePdf: CompanyUpdateData = { attachment: pdfFile(5) }
export const companyUpdateEmpty: CompanyUpdateData = {}
export const companyUpdateLoading: CompanyUpdateData = { loading: true }
