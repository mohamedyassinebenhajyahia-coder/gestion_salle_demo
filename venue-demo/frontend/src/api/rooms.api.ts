import { http } from './http'
import { Room } from '../types'

export const roomsApi = {
  async list() {
    const { data } = await http.get('/rooms')
    return data as Room[]
  }
}
