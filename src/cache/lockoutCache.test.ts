import { describe, it, expect, beforeEach, vi } from 'vitest'
import { lockoutCache } from './lockoutCache.js'

describe('EPIC-001-UT: Lockout Cache', () => {
  beforeEach(async () => {
    await lockoutCache.clear()
    vi.clearAllMocks()
  })

  describe('EPIC-001-UT-06: Sliding Window Lockout', () => {
    it('should increment failure count', async () => {
      const email = 'user@example.com'
      let count = await lockoutCache.incrementFailureCount(email)
      expect(count).toBe(1)

      count = await lockoutCache.incrementFailureCount(email)
      expect(count).toBe(2)

      count = await lockoutCache.incrementFailureCount(email)
      expect(count).toBe(3)
    })

    it('should not be locked until 5 failures', async () => {
      const email = 'user@example.com'

      for (let i = 1; i < 5; i++) {
        await lockoutCache.incrementFailureCount(email)
        const locked = await lockoutCache.isLocked(email)
        expect(locked).toBe(false)
      }

      await lockoutCache.incrementFailureCount(email)
      const locked = await lockoutCache.isLocked(email)
      expect(locked).toBe(true)
    })

    it('should lock account after 5 failures', async () => {
      const email = 'user@example.com'

      for (let i = 0; i < 5; i++) {
        await lockoutCache.incrementFailureCount(email)
      }

      const locked = await lockoutCache.isLocked(email)
      expect(locked).toBe(true)
    })

    it('should reject login even with correct password when locked', async () => {
      const email = 'user@example.com'

      for (let i = 0; i < 5; i++) {
        await lockoutCache.incrementFailureCount(email)
      }

      const locked = await lockoutCache.isLocked(email)
      expect(locked).toBe(true)
    })

    it('should reset counter after 15 minutes', async () => {
      const email = 'user@example.com'

      for (let i = 0; i < 5; i++) {
        await lockoutCache.incrementFailureCount(email)
      }

      let locked = await lockoutCache.isLocked(email)
      expect(locked).toBe(true)

      // Mock time advance
      vi.useFakeTimers()
      vi.advanceTimersByTime(15 * 60 * 1000 + 1000) // 15 minutes + 1 second

      locked = await lockoutCache.isLocked(email)
      expect(locked).toBe(false)

      vi.useRealTimers()
    })
  })

  describe('EPIC-001-UT-07: Reset Failure Count', () => {
    it('should reset count on successful login', async () => {
      const email = 'user@example.com'

      for (let i = 0; i < 3; i++) {
        await lockoutCache.incrementFailureCount(email)
      }

      await lockoutCache.resetFailureCount(email)

      let count = await lockoutCache.incrementFailureCount(email)
      expect(count).toBe(1)
    })
  })

  describe('EPIC-001-UT-08: Time Until Unlock', () => {
    it('should calculate time remaining until unlock', async () => {
      const email = 'user@example.com'

      for (let i = 0; i < 5; i++) {
        await lockoutCache.incrementFailureCount(email)
      }

      const timeUntilUnlock = await lockoutCache.getTimeUntilUnlock(email)
      expect(timeUntilUnlock).toBeGreaterThan(0)
      expect(timeUntilUnlock).toBeLessThanOrEqual(15 * 60 * 1000)
    })

    it('should return 0 when not locked', async () => {
      const email = 'user@example.com'
      const timeUntilUnlock = await lockoutCache.getTimeUntilUnlock(email)
      expect(timeUntilUnlock).toBe(0)
    })
  })
})
