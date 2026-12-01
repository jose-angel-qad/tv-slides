import type { CompanyUpdateData } from './types'
import { lotoProcedure, photos } from '../_shared/attachmentMock'

export const companyUpdateLandscape: CompanyUpdateData = { attachment: photos.steelWorker }
export const companyUpdatePortrait: CompanyUpdateData = { attachment: photos.technician }
export const companyUpdatePdf: CompanyUpdateData = { attachment: lotoProcedure }
export const companyUpdateEmpty: CompanyUpdateData = {}
export const companyUpdateLoading: CompanyUpdateData = { loading: true }
