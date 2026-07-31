import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../api/axios'
import { User, LoginRequest, SignupRequest } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (data: LoginRequest) => Promise<void>
  signup: (data: SignupRequest) => Promise<void>
  forgotPassword: (email: string) => Promise<void>
  resetPassword: (token: string, password: String) => Promise<void>
  logout: () => void
  fetchMe: () => Promise<void>
  updateUser: (user: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (data: LoginRequest) => {
        const response = await api.post('/auth/login', data)
        const token = response.data.data.token
        const fetchedUser = response.data.data
        
        localStorage.setItem('token', token)
        set({ 
          token, 
          isAuthenticated: true, 
          user: {
            id: fetchedUser.id,
            fullName: fetchedUser.fullName,
            email: fetchedUser.email,
            role: fetchedUser.role,
            enabled: true
          }
        })
      },

      signup: async (data: SignupRequest) => {
        await api.post('/auth/signup', data)
      },

      forgotPassword: async (email: string) => {
        await api.post('/auth/forgot-password', { email })
      },

      resetPassword: async (token: string, password: String) => {
        await api.post('/auth/reset-password', { token, password })
      },

      logout: () => {
        localStorage.removeItem('token')
        set({ user: null, token: null, isAuthenticated: false })
      },

      fetchMe: async () => {
        try {
          const token = localStorage.getItem('token')
          if (!token) throw new Error('No token')
          const response = await api.get('/auth/me')
          set({ user: response.data.data, token, isAuthenticated: true })
        } catch (error) {
          localStorage.removeItem('token')
          set({ user: null, token: null, isAuthenticated: false })
        }
      },

      updateUser: (updated) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updated } : null,
        })),
    }),
    {
      name: 'ems-auth',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
