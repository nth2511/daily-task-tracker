import { createContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { AuthContextType, AuthState, LoginCredentials } from '../types/auth.js'
import { authClient } from '../api/authClient.js'
import { setAuthContext } from '../api/httpClient.js'

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

const REFRESH_TOKEN_BUFFER_MS = 2 * 60 * 1000 // Refresh 2 minutes before expiry

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    accessToken: null,
    user: null,
    isLoading: false,
    error: null,
    rememberMe: false,
  })

  let refreshIntervalId: NodeJS.Timeout | null = null

  const refreshToken = useCallback(async (): Promise<boolean> => {
    try {
      const { accessToken } = await authClient.refresh()
      setState((prev) => ({
        ...prev,
        accessToken,
        error: null,
      }))

      // Reschedule next refresh
      scheduleTokenRefresh(accessToken)

      return true
    } catch (err) {
      setState((prev) => ({
        ...prev,
        accessToken: null,
        user: null,
        error: 'Session expired. Please login again.',
      }))
      return false
    }
  }, [])

  const scheduleTokenRefresh = (token: string) => {
    if (refreshIntervalId) {
      clearTimeout(refreshIntervalId)
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      const expiryMs = payload.exp * 1000
      const now = Date.now()
      const timeUntilExpiry = expiryMs - now

      if (timeUntilExpiry > REFRESH_TOKEN_BUFFER_MS) {
        const timeUntilRefresh = timeUntilExpiry - REFRESH_TOKEN_BUFFER_MS
        refreshIntervalId = setTimeout(() => {
          refreshToken()
        }, timeUntilRefresh)
      }
    } catch (err) {
      console.error('Failed to parse token', err)
    }
  }

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }))
      try {
        const { accessToken, user } = await authClient.login({
          email: credentials.email,
          password: credentials.password,
          rememberMe: credentials.rememberMe,
        })

        setState({
          accessToken,
          user,
          isLoading: false,
          error: null,
          rememberMe: credentials.rememberMe,
        })

        scheduleTokenRefresh(accessToken)
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Login failed'
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }))
        throw err
      }
    },
    [refreshToken],
  )

  const logout = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true }))
    try {
      await authClient.logout()
      setState({
        accessToken: null,
        user: null,
        isLoading: false,
        error: null,
        rememberMe: false,
      })

      if (refreshIntervalId) {
        clearTimeout(refreshIntervalId)
      }
    } catch (err) {
      console.error('Logout error:', err)
      setState((prev) => ({
        ...prev,
        isLoading: false,
      }))
    }
  }, [])

  const clearError = useCallback(() => {
    setState((prev) => ({
      ...prev,
      error: null,
    }))
  }, [])

  // Try to restore session on mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const { accessToken } = await authClient.refresh()
        setState((prev) => ({
          ...prev,
          accessToken,
        }))
        scheduleTokenRefresh(accessToken)
      } catch {
        // Silent fail if no session to restore
      }
    }

    restoreSession()
  }, [])

  // Set auth context for HTTP client
  useEffect(() => {
    setAuthContext({ refreshToken })
  }, [refreshToken])

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    refreshToken,
    clearError,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
