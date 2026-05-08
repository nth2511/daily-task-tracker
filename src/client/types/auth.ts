export interface User {
  id: string
  email: string
}

export interface AuthState {
  accessToken: string | null
  user: User | null
  isLoading: boolean
  error: string | null
  rememberMe: boolean
}

export interface LoginCredentials {
  email: string
  password: string
  rememberMe: boolean
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
  refreshToken: () => Promise<boolean>
  clearError: () => void
}
