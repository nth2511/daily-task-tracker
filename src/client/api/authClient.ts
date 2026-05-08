import { httpClient } from './httpClient.js'
import { LoginRequest, LoginResponse } from '../../types/auth.js'

export const authClient = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await httpClient.post<LoginResponse>('/auth/login', {
      email: credentials.email,
      password: credentials.password,
      rememberMe: credentials.rememberMe,
    })
    return response.data
  },

  async logout(): Promise<void> {
    await httpClient.post('/auth/logout')
  },

  async refresh(): Promise<{ accessToken: string }> {
    const response = await httpClient.post<{ accessToken: string }>('/auth/refresh')
    return response.data
  },
}
