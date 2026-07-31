import axios from 'axios'
import { useAuthStore } from '../store'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle 401 auto-logout
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  signup: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
  me: () => api.get('/auth/me'),
  ping: () => api.get('/auth/ping'),
}

// ─── Employees ─────────────────────────────────────────────────────────────────
export const employeeApi = {
  getAll: (params?: { search?: string; dept?: string; status?: string }) =>
    api.get('/employees', { params }),
  getById: (id: number) => api.get(`/employees/${id}`),
  create: (data: object) => api.post('/employees', data),
  update: (id: number, data: object) => api.put(`/employees/${id}`, data),
  delete: (id: number) => api.delete(`/employees/${id}`),
  getStats: () => api.get('/employees/stats'),
}

// ─── Attendance ────────────────────────────────────────────────────────────────
export const attendanceApi = {
  getAll: (params?: object) => api.get('/attendance', { params }),
  getToday: () => api.get('/attendance/today'),
  getMonthly: (params?: object) => api.get('/attendance/monthly', { params }),
  checkIn: (employeeId: number, notes?: string) =>
    api.post('/attendance/check-in', { employeeId, notes }),
  checkOut: (employeeId: number) =>
    api.post('/attendance/check-out', { employeeId }),
  create: (data: object) => api.post('/attendance', data),
  update: (id: number, data: object) => api.put(`/attendance/${id}`, data),
  delete: (id: number) => api.delete(`/attendance/${id}`),
}

// ─── Leaves ────────────────────────────────────────────────────────────────────
export const leaveApi = {
  getAll: (params?: object) => api.get('/leaves', { params }),
  getById: (id: number) => api.get(`/leaves/${id}`),
  apply: (data: object) => api.post('/leaves/apply', data),
  approve: (id: number, approvedBy?: string) =>
    api.put(`/leaves/${id}/approve`, { approvedBy }),
  reject: (id: number, rejectionReason?: string) =>
    api.put(`/leaves/${id}/reject`, { rejectionReason }),
  cancel: (id: number) => api.put(`/leaves/${id}/cancel`),
  getBalance: (employeeId: number) =>
    api.get('/leaves/balance', { params: { employeeId } }),
  getSummary: () => api.get('/leaves/summary'),
}

// ─── Departments ───────────────────────────────────────────────────────────────
export const departmentApi = {
  getAll: () => api.get('/departments'),
  create: (data: object) => api.post('/departments', data),
  update: (id: number, data: object) => api.put(`/departments/${id}`, data),
  delete: (id: number) => api.delete(`/departments/${id}`),
}
