import { describe, it, expect, beforeEach } from 'vitest'
import { authService } from './authService.js'
import { userRepository } from '../repositories/userRepository.js'
import { refreshTokenRepository } from '../repositories/refreshTokenRepository.js'
import { lockoutCache } from '../cache/lockoutCache.js'
import { hashPassword } from '../utils/passwordUtils.js'
import { AppError } from '../server/middleware/errorHandler.js'

describe('EPIC-001-IT: Auth Service', () => {
  beforeEach(async () => {
    await userRepository.clear()
    await refreshTokenRepository.clear()
    await lockoutCache.clear()
  })

  describe('EPIC-001-IT-01: Successful Login Flow', () => {
    it('should login with correct credentials', async () => {
      // Setup
      const email = 'user@example.com'
      const password = 'password123'
      const passwordHash = await hashPassword(password)
      await userRepository.create(email, passwordHash)

      // Act
      const result = await authService.login(email, password, false)

      // Assert
      expect(result.accessToken).toBeDefined()
      expect(result.user.email).toBe(email)
      expect(result.refreshToken).toBeDefined()
    })

    it('should reset failure count on successful login', async () => {
      const email = 'user@example.com'
      const password = 'password123'
      const passwordHash = await hashPassword(password)
      const user = await userRepository.create(email, passwordHash)

      // Simulate failed attempts
      for (let i = 0; i < 3; i++) {
        try {
          await authService.login(email, 'wrongpassword')
        } catch {
          // Expected
        }
      }

      // Successful login should reset counter
      const result = await authService.login(email, password, false)
      expect(result.user.id).toBe(user.id)

      // New failures should start from 0
      for (let i = 0; i < 4; i++) {
        try {
          await authService.login(email, 'wrongpassword')
        } catch {
          // Expected
        }
      }

      // 4 failures should not lock
      const result2 = await authService.login(email, password, false)
      expect(result2.user.id).toBe(user.id)
    })
  })

  describe('EPIC-001-IT-02: Invalid Credentials', () => {
    it('should reject non-existent email', async () => {
      expect(authService.login('nonexistent@example.com', 'password')).rejects.toThrow(
        'Invalid email or password',
      )
    })

    it('should reject wrong password', async () => {
      const email = 'user@example.com'
      const password = 'password123'
      const passwordHash = await hashPassword(password)
      await userRepository.create(email, passwordHash)

      expect(authService.login(email, 'wrongpassword')).rejects.toThrow(
        'Invalid email or password',
      )
    })
  })

  describe('EPIC-001-IT-03: Account Lockout', () => {
    it('should lock account after 5 failures', async () => {
      const email = 'user@example.com'
      const password = 'password123'
      const passwordHash = await hashPassword(password)
      await userRepository.create(email, passwordHash)

      // Make 5 failed attempts
      for (let i = 0; i < 5; i++) {
        try {
          await authService.login(email, 'wrongpassword')
        } catch {
          // Expected
        }
      }

      // 6th attempt should be locked
      expect(authService.login(email, password)).rejects.toThrow(
        'temporarily locked',
      )
    })
  })

  describe('EPIC-001-IT-04: Refresh Token', () => {
    it('should generate refresh token', async () => {
      const email = 'user@example.com'
      const password = 'password123'
      const passwordHash = await hashPassword(password)
      await userRepository.create(email, passwordHash)

      const result = await authService.login(email, password, true)

      expect(result.refreshToken).toBeDefined()
      expect(result.refreshTokenExpiry.getTime()).toBeGreaterThan(new Date().getTime())
    })

    it('should allow token refresh', async () => {
      const email = 'user@example.com'
      const password = 'password123'
      const passwordHash = await hashPassword(password)
      await userRepository.create(email, passwordHash)

      const loginResult = await authService.login(email, password, true)

      const refreshResult = await authService.refresh(loginResult.refreshToken)
      expect(refreshResult.accessToken).toBeDefined()
    })
  })
})
