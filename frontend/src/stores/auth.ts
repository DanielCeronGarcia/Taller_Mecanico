import { defineStore } from 'pinia'
import { api } from '../services/api'

export type Role = string
export interface User { id: number; email: string; username?: string; full_name: string; first_name?: string; paternal_surname?: string; maternal_surname?: string; phone?: string; age?: number; role: Role }

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: null as User | null, loading: false }),
  getters: { isAuthenticated: () => Boolean(localStorage.getItem('access_token')) },
  actions: {
    async login(email: string, password: string) {
      try {
        const { data } = await api.post('/auth/login', { email, password })
        localStorage.setItem('access_token', data.access_token)
        await this.loadUser()
      } catch (error) {
        // Evita que un token incompleto deje la pantalla de acceso en un estado inválido.
        this.clearSession()
        throw error
      }
    },
    async loadUser() { this.user = (await api.get<User>('/auth/me')).data },
    clearSession() { localStorage.removeItem('access_token'); this.user = null },
    async logout() { await api.post('/auth/logout'); this.clearSession() }
  }
})
