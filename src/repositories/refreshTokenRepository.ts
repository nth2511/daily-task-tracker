import { RefreshToken } from '../types/auth.js'

// In-memory storage (mock implementation)
const tokens: Map<string, RefreshToken> = new Map()

let tokenIdCounter = 1

export const refreshTokenRepository = {
  async create(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<RefreshToken> {
    const id = `token-${tokenIdCounter++}`
    const token: RefreshToken = {
      id,
      user_id: userId,
      token_hash: tokenHash,
      expires_at: expiresAt,
      created_at: new Date(),
    }
    tokens.set(id, token)
    return token
  },

  async findByHash(tokenHash: string): Promise<RefreshToken | null> {
    for (const token of tokens.values()) {
      if (token.token_hash === tokenHash && !token.revoked_at) {
        return token
      }
    }
    return null
  },

  async revoke(tokenHash: string): Promise<void> {
    for (const [key, token] of tokens.entries()) {
      if (token.token_hash === tokenHash) {
        tokens.set(key, {
          ...token,
          revoked_at: new Date(),
        })
      }
    }
  },

  async isExpired(token: RefreshToken): Promise<boolean> {
    return token.expires_at < new Date()
  },

  // For testing
  async clear(): Promise<void> {
    tokens.clear()
    tokenIdCounter = 1
  },
}
