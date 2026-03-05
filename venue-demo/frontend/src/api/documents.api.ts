import { http } from './http'
import { DocItem } from '../types'

export const documentsApi = {
  async list(bookingId: number) {
    const { data } = await http.get(`/bookings/${bookingId}/documents`)
    return data as DocItem[]
  },
  async generateQuote(bookingId: number) {
    const { data } = await http.post(`/bookings/${bookingId}/documents/quote`)
    return data as DocItem
  },
  async generateContract(bookingId: number) {
    const { data } = await http.post(`/bookings/${bookingId}/documents/contract`)
    return data as DocItem
  },
  downloadUrl(documentId: number) {
    const base = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1').replace(/\/$/, '')
    return `${base}/documents/${documentId}/download`
  }
}
