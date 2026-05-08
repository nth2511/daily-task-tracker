import { describe, it, expect } from 'vitest'
import { hashPassword, comparePassword } from './passwordUtils.js'

describe('EPIC-001-UT: Password Utils', () => {
  describe('EPIC-001-UT-01: hashPassword', () => {
    it('should hash a password', async () => {
      const password = 'testPassword123'
      const hash = await hashPassword(password)

      expect(hash).toBeDefined()
      expect(hash.length).toBe(60) // bcrypt hash is 60 chars
      expect(hash).not.toBe(password)
    })

    it('should produce different hashes for same password', async () => {
      const password = 'testPassword123'
      const hash1 = await hashPassword(password)
      const hash2 = await hashPassword(password)

      expect(hash1).not.toBe(hash2)
    })
  })

  describe('EPIC-001-UT-02: comparePassword', () => {
    it('should return true for correct password', async () => {
      const password = 'testPassword123'
      const hash = await hashPassword(password)
      const match = await comparePassword(password, hash)

      expect(match).toBe(true)
    })

    it('should return false for incorrect password', async () => {
      const password = 'testPassword123'
      const wrongPassword = 'wrongPassword456'
      const hash = await hashPassword(password)
      const match = await comparePassword(wrongPassword, hash)

      expect(match).toBe(false)
    })

    it('should be case sensitive', async () => {
      const password = 'TestPassword123'
      const hash = await hashPassword(password)
      const match = await comparePassword('testpassword123', hash)

      expect(match).toBe(false)
    })
  })
})
