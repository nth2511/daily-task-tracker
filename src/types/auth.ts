export interface User {
  id: string
  email: string
  password_hash: string
  created_at: Date
  updated_at: Date
  deleted_at?: Date | null
}

export interface LoginRequest {
  email: string
  password: string
  rememberMe?: boolean
}

export interface LoginResponse {
  accessToken: string
  user: {
    id: string
    email: string
  }
}

export interface LogoutRequest {
  // no body
}

export interface RefreshTokenRequest {
  // cookie-based, no body
}

export interface RefreshTokenResponse {
  accessToken: string
}

export interface AuthToken {
  userId: string
  email: string
  iat: number
  exp: number
}

export interface RefreshToken {
  id: string
  user_id: string
  token_hash: string
  expires_at: Date
  revoked_at?: Date | null
  created_at: Date
}

export interface FailureCount {
  count: number
  first_attempt_ts: number
}

export interface ErrorResponse {
  error: string
}

export interface ValidationErrorResponse {
  errors: Record<string, string>
}
