import axios, { AxiosError } from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const httpClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 10000,
})

// Store auth context reference to avoid circular dependency
let authContext: { refreshToken: () => Promise<boolean> } | null = null

export function setAuthContext(context: { refreshToken: () => Promise<boolean> }) {
  authContext = context
}

// Response interceptor for token refresh
httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && originalRequest && !originalRequest.headers['x-retry']) {
      originalRequest.headers['x-retry'] = 'true'

      if (authContext) {
        const success = await authContext.refreshToken()
        if (success) {
          return httpClient(originalRequest)
        }
      }
    }

    return Promise.reject(error)
  },
)
