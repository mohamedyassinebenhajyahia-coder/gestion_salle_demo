import { http } from './http'
import { BookingCalendarItem, BookingDetails, BookingStatus } from '../types'

export const bookingsApi = {
  async list(params: any) {
    const { data } = await http.get('/bookings', { params })
    return data as BookingCalendarItem[]
  },
  async calendar(roomId: number | null, from: string, to: string) {
    const { data } = await http.get('/bookings/calendar', { params: { roomId: roomId ?? undefined, from, to } })
    return data as BookingCalendarItem[]
  },
  async get(id: number) {
    const { data } = await http.get(`/bookings/${id}`)
    return data as BookingDetails
  },
  async create(payload: any) {
    const { data } = await http.post('/bookings', payload)
    return data as BookingDetails
  },
  async update(id: number, payload: any) {
    const { data } = await http.put(`/bookings/${id}`, payload)
    return data as BookingDetails
  },
  async patchStatus(id: number, status: BookingStatus) {
    const { data } = await http.patch(`/bookings/${id}/status`, { status })
    return data as BookingDetails
  }
}
