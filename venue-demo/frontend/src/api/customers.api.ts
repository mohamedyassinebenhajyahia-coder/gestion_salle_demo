import { http } from './http'
import { Customer } from '../types'

export const customersApi = {
  async list(search?: string) {
    const { data } = await http.get('/customers', { params: { search } })
    return data as Customer[]
  },
  async get(id: number) {
    const { data } = await http.get(`/customers/${id}`)
    return data as Customer
  },
  async create(payload: Partial<Customer>) {
    const { data } = await http.post('/customers', payload)
    return data as Customer
  }
}
