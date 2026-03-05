import { http } from './http'

export const authApi = {
  async login(username: string, password: string) {
    const { data } = await http.post('/auth/login', { username, password })
    return data as { token: string; displayName: string }
  }
}
