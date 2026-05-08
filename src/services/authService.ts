import { userRepository } from '../repositories/userRepository.js'
import { refreshTokenRepository } from '../repositories/refreshTokenRepository.js'
import { lockoutCache } from '../cache/lockoutCache.js'
import { hashPassword, comparePassword, dummyBcryptHash } from '../utils/passwordUtils.js'
import { generateAccessToken, generateRefreshToken, hashRefreshToken } from '../utils/tokenUtils.js'
import { AppError } from '../server/middleware/errorHandler.js'

export const authService = {
  async login(
    email: string,
    password: string,
    rememberMe: boolean = false,
  ): Promise<{ accessToken: string; user: { id: string; email: string }; refreshToken: string; refreshTokenExpiry: Date }> {
    const lowerEmail = email.toLowerCase()

    // Check account lockout
    const isLocked = await lockoutCache.isLocked(lowerEmail)
    if (isLocked) {
      const timeUntilUnlock = await lockoutCache.getTimeUntilUnlock(lowerEmail)
      const minutesRemaining = Math.ceil(timeUntilUnlock / 1000 / 60)
      throw new AppError(
        `Your account has been temporarily locked due to too many failed attempts. Please try again in ${minutesRemaining} minutes.`,
        429,
      )
    }

    // Find user
    const user = await userRepository.findByEmail(lowerEmail)

    if (!user) {
      // Increment failure count
      await lockoutCache.incrementFailureCount(lowerEmail)

      // Run dummy hash to prevent timing attack
      await dummyBcryptHash()

      throw new AppError('Invalid email or password. Please try again.', 401)
    }

    // Compare password
    const passwordMatch = await comparePassword(password, user.password_hash)

    if (!passwordMatch) {
      // Increment failure count
      await lockoutCache.incrementFailureCount(lowerEmail)

      throw new AppError('Invalid email or password. Please try again.', 401)
    }

    // Success! Reset failure count
    await lockoutCache.resetFailureCount(lowerEmail)

    // Generate tokens
    const accessToken = generateAccessToken({ userId: user.id, email: user.email })
    const [refreshToken, refreshTokenHash] = generateRefreshToken()

    // Store refresh token
    const expiresAt = new Date(
      Date.now() + (rememberMe ? 7 * 24 * 60 * 60 * 1000 : 0), // 7 days if remember me, else session
    )
    await refreshTokenRepository.create(user.id, refreshTokenHash, expiresAt)

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
      },
      refreshToken,
      refreshTokenExpiry: expiresAt,
    }
  },

  async logout(refreshToken: string): Promise<void> {
    const tokenHash = hashRefreshToken(refreshToken)
    await refreshTokenRepository.revoke(tokenHash)
  },

  async refresh(refreshToken: string): Promise<{ accessToken: string }> {
    const tokenHash = hashRefreshToken(refreshToken)

    const token = await refreshTokenRepository.findByHash(tokenHash)

    if (!token) {
      throw new AppError('Unauthorized', 401)
    }

    if (await refreshTokenRepository.isExpired(token)) {
      throw new AppError('Unauthorized', 401)
    }

    const user = await userRepository.findById(token.user_id)

    if (!user) {
      throw new AppError('Unauthorized', 401)
    }

    const accessToken = generateAccessToken({ userId: user.id, email: user.email })

    return { accessToken }
  },
}
