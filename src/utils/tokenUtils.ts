import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { env } from '../config/env.js'
import { AuthToken } from '../types/auth.js'

export function generateAccessToken(payload: { userId: string; email: string }): string {
  return jwt.sign(payload, env.jwtSecret, {
    algorithm: env.jwtAlgorithm as jwt.Algorithm,
    expiresIn: env.jwtExpiresIn,
  })
}

export function verifyAccessToken(token: string): AuthToken {
  try {
    return jwt.verify(token, env.jwtSecret, {
      algorithms: [env.jwtAlgorithm as jwt.Algorithm],
    }) as AuthToken
  } catch (err) {
    throw new Error('Invalid token')
  }
}

export function generateRefreshToken(): [token: string, hash: string] {
  const token = crypto.randomBytes(32).toString('hex')
  const hash = crypto.createHash('sha256').update(token).digest('hex')
  return [token, hash]
}

export function hashRefreshToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}
