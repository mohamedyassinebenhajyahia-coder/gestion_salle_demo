const KEY = 'venue_demo_token'

export const authStore = {
  login(token: string) { localStorage.setItem(KEY, token) },
  logout() { localStorage.removeItem(KEY) },
  getToken() { return localStorage.getItem(KEY) },
  isLoggedIn() { return !!localStorage.getItem(KEY) }
}
