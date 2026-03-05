import { http } from './http'
import { DashboardMode, MonthPoint, Summary } from '../types'

export const dashboardApi = {
  async summary(roomId: number | null, year: number, month: number | null, mode: DashboardMode) {
    const { data } = await http.get('/dashboard/summary', { params: { roomId: roomId ?? undefined, year, month: month ?? undefined, mode } })
    return data as Summary
  },
  async revenueByMonth(roomId: number | null, year: number, mode: DashboardMode) {
    const { data } = await http.get('/dashboard/revenue-by-month', { params: { roomId: roomId ?? undefined, year, mode } })
    return data as MonthPoint[]
  },
  async occupancyByMonth(roomId: number | null, year: number) {
    const { data } = await http.get('/dashboard/occupancy-by-month', { params: { roomId: roomId ?? undefined, year } })
    return data as MonthPoint[]
  }
}
