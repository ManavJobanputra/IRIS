import { create } from 'zustand'
import { login as apiLogin, register as apiRegister, me as apiMe, apiError } from '../api/client'

interface AuthState {
  user: { email: string } | null
  loading: boolean
  error: string | null
  token: string | null
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string) => Promise<boolean>
  logout: () => void
  hydrate: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('iris_token') : null,

  hydrate: async () => {
    const token = localStorage.getItem('iris_token')
    if (!token) return
    try {
      const user = await apiMe()
      set({ user, token })
    } catch {
      localStorage.removeItem('iris_token')
      set({ user: null, token: null })
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const token = await apiLogin(email, password)
      localStorage.setItem('iris_token', token)
      const user = await apiMe()
      set({ user, token, loading: false })
      return true
    } catch (err) {
      set({ error: apiError(err, 'Login failed'), loading: false })
      return false
    }
  },

  register: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const token = await apiRegister(email, password)
      localStorage.setItem('iris_token', token)
      const user = await apiMe()
      set({ user, token, loading: false })
      return true
    } catch (err) {
      set({ error: apiError(err, 'Signup failed'), loading: false })
      return false
    }
  },

  logout: () => {
    localStorage.removeItem('iris_token')
    set({ user: null, token: null })
  },
}))
