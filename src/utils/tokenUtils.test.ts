import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  generateAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from './tokenUtils.js'

describe('EPIC-001-UT: Token Utils', () => {
  describe('EPIC-001-UT-04: JWT Token Generation & Validation', () => {
    it('should generate a valid access token', () => {
      const payload = { userId: 'user123', email: 'user@example.com' }
      const token = generateAccessToken(payload)

      expect(token).toBeDefined()
      expect(typeof token).toBe('string')
      expect(token.split('.').length).toBe(3) // JWT has 3 parts
    })

    it('should verify a valid access token', () => {
      const payload = { userId: 'user123', email: 'user@example.com' }
      const token = generateAccessToken(payload)
      const decoded = verifyAccessToken(token)

      expect(decoded.userId).toBe(payload.userId)
      expect(decoded.email).toBe(payload.email)
      expect(decoded.exp).toBeGreaterThan(Math.floor(Date.now() / 1000))
    })

    it('should throw error for tampered token', () => {
      const payload = { userId: 'user123', email: 'user@example.com' }
      const token = generateAccessToken(payload)
      const tampered = token.slice(0, -10) + 'xxxxxxxxxx'

      expect(() => verifyAccessToken(tampered)).toThrow()
    })

    it('should throw error for invalid token', () => {
      expect(() => verifyAccessToken('invalid.token.here')).toThrow()
    })
  })

  describe('EPIC-001-UT-05: Opaque Refresh Token Generation', () => {
    it('should generate a refresh token and hash', () => {
      const [token, hash] = generateRefreshToken()

      expect(token).toBeDefined()
      expect(hash).toBeDefined()
      expect(token.length).toBe(64) // 32 bytes * 2 hex chars
      expect(hash.length).toBe(64) // SHA256 hex string
    })

    it('should generate unique tokens', () => {
      const tokens = Array(10)
        .fill(0)
        .map(() => generateRefreshToken()[0])
      const uniqueTokens = new Set(tokens)

      expect(uniqueTokens.size).toBe(10)
    })

    it('should hash token consistently', () => {
      const token = 'abc123'
      const hash1 = hashRefreshToken(token)
      const hash2 = hashRefreshToken(token)

      expect(hash1).toBe(hash2)
    })
  })
})
