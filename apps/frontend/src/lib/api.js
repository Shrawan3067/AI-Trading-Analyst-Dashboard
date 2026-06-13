import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('refreshToken')
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken,
        })

        const { accessToken } = response.data
        localStorage.setItem('token', accessToken)

        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: (data) => api.post('/auth/logout', data),
  refreshToken: (data) => api.post('/auth/refresh', data),
  getCurrentUser: () => api.get('/auth/me'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
}

export const dashboardAPI = {
  getMetrics: () => api.get('/dashboard/metrics'),
  getOverview: () => api.get('/dashboard/overview'),
}

export const analyticsAPI = {
  getAnalytics: (params) => api.get('/analytics', { params }),
  getElectricity: (params) => api.get('/analytics/electricity', { params }),
  getGas: (params) => api.get('/analytics/gas', { params }),
  getCarbon: (params) => api.get('/analytics/carbon', { params }),
  getDemand: (params) => api.get('/analytics/demand', { params }),
  getSupply: (params) => api.get('/analytics/supply', { params }),
}

export const forecastAPI = {
  getForecasts: (params) => api.get('/forecast', { params }),
  getElectricity: (params) => api.get('/forecast/electricity', { params }),
  getGas: (params) => api.get('/forecast/gas', { params }),
  getDemand: (params) => api.get('/forecast/demand', { params }),
  getSupply: (params) => api.get('/forecast/supply', { params }),
  generate: (data) => api.post('/forecast/generate', data),
}

export const alertAPI = {
  getAlerts: (params) => api.get('/alert', { params }),
  getAlertById: (id) => api.get(`/alert/${id}`),
  createAlert: (data) => api.post('/alert', data),
  updateAlert: (id, data) => api.put(`/alert/${id}`, data),
  deleteAlert: (id) => api.delete(`/alert/${id}`),
  resolveAlert: (id) => api.post(`/alert/${id}/resolve`),
  dismissAlert: (id) => api.post(`/alert/${id}/dismiss`),
}

export const chatAPI = {
  sendMessage: (data) => api.post('/chat/message', data),
  getSessions: () => api.get('/chat/sessions'),
  getSessionById: (id) => api.get(`/chat/sessions/${id}`),
  deleteSession: (id) => api.delete(`/chat/sessions/${id}`),
}

export const documentAPI = {
  uploadDocument: (data) => api.post('/document/upload', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getDocuments: () => api.get('/document'),
  getDocumentById: (id) => api.get(`/document/${id}`),
  deleteDocument: (id) => api.delete(`/document/${id}`),
  searchDocuments: (data) => api.post('/document/search', data),
}

export const reportAPI = {
  getReports: (params) => api.get('/report', { params }),
  getReportById: (id) => api.get(`/report/${id}`),
  createReport: (data) => api.post('/report', data),
  updateReport: (id, data) => api.put(`/report/${id}`, data),
  deleteReport: (id) => api.delete(`/report/${id}`),
  publishReport: (id) => api.post(`/report/${id}/publish`),
}

export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
  getSystemHealth: () => api.get('/admin/health'),
}

export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.put('/user/profile', data),
  changePassword: (data) => api.post('/user/change-password', data),
  getPreferences: () => api.get('/user/preferences'),
  updatePreferences: (data) => api.put('/user/preferences', data),
}

export default api
