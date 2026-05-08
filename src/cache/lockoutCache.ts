import { FailureCount } from '../types/auth.js'

// In-memory cache (mock implementation)
// In production, this would use Redis
const lockoutMap: Map<string, FailureCount> = new Map()

const LOCKOUT_WINDOW_MS = 15 * 60 * 1000 // 15 minutes

export const lockoutCache = {
  async incrementFailureCount(email: string): Promise<number> {
    const lowerEmail = email.toLowerCase()
    const existing = lockoutMap.get(lowerEmail)
    const now = Date.now()

    if (!existing) {
      const count: FailureCount = { count: 1, first_attempt_ts: now }
      lockoutMap.set(lowerEmail, count)
      return 1
    }

    // Check if window expired
    if (now - existing.first_attempt_ts > LOCKOUT_WINDOW_MS) {
      // Reset window
      const count: FailureCount = { count: 1, first_attempt_ts: now }
      lockoutMap.set(lowerEmail, count)
      return 1
    }

    // Window still active, increment
    existing.count++
    return existing.count
  },

  async isLocked(email: string): Promise<boolean> {
    const lowerEmail = email.toLowerCase()
    const count = lockoutMap.get(lowerEmail)

    if (!count) {
      return false
    }

    const now = Date.now()

    // Check if window expired
    if (now - count.first_attempt_ts > LOCKOUT_WINDOW_MS) {
      lockoutMap.delete(lowerEmail)
      return false
    }

    return count.count >= 5
  },

  async getTimeUntilUnlock(email: string): Promise<number> {
    const lowerEmail = email.toLowerCase()
    const count = lockoutMap.get(lowerEmail)

    if (!count) {
      return 0
    }

    const now = Date.now()
    const windowEnd = count.first_attempt_ts + LOCKOUT_WINDOW_MS
    const timeLeft = Math.max(0, windowEnd - now)

    return timeLeft
  },

  async resetFailureCount(email: string): Promise<void> {
    const lowerEmail = email.toLowerCase()
    lockoutMap.delete(lowerEmail)
  },

  // For testing
  async clear(): Promise<void> {
    lockoutMap.clear()
  },
}
