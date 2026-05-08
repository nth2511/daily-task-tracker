import { User } from '../types/auth.js'

// In-memory storage (mock implementation)
// In production, this would connect to PostgreSQL
const users: Map<string, User> = new Map()

let userIdCounter = 1

export const userRepository = {
  async findByEmail(email: string): Promise<User | null> {
    const lowerEmail = email.toLowerCase()
    for (const user of users.values()) {
      if (user.email.toLowerCase() === lowerEmail && !user.deleted_at) {
        return user
      }
    }
    return null
  },

  async findById(id: string): Promise<User | null> {
    const user = users.get(id)
    return user && !user.deleted_at ? user : null
  },

  async create(email: string, passwordHash: string): Promise<User> {
    const id = `user-${userIdCounter++}`
    const now = new Date()
    const user: User = {
      id,
      email: email.toLowerCase(),
      password_hash: passwordHash,
      created_at: now,
      updated_at: now,
    }
    users.set(id, user)
    return user
  },

  async update(id: string, updates: Partial<User>): Promise<User> {
    const user = users.get(id)
    if (!user) {
      throw new Error('User not found')
    }
    const updated: User = {
      ...user,
      ...updates,
      id: user.id,
      created_at: user.created_at,
      updated_at: new Date(),
    }
    users.set(id, updated)
    return updated
  },

  // For testing
  async clear(): Promise<void> {
    users.clear()
    userIdCounter = 1
  },
}
