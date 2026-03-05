import { http } from './http'
import { Payment } from '../types'

export const paymentsApi = {
  async list(bookingId: number) {
    const { data } = await http.get(`/bookings/${bookingId}/payments`)
    return data as Payment[]
  },
  async create(bookingId: number, payload: any) {
    const { data } = await http.post(`/bookings/${bookingId}/payments`, payload)
    return data as Payment
  }
}
