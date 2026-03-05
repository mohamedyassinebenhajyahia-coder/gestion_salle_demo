import { http } from './http'
import { ReminderLog } from '../types'

export const remindersApi = {
  async list(bookingId: number) {
    const { data } = await http.get(`/bookings/${bookingId}/reminders`)
    return data as ReminderLog[]
  },
  async send(bookingId: number, payload: any) {
    const { data } = await http.post(`/bookings/${bookingId}/reminders/send`, payload)
    return data as ReminderLog
  }
}
