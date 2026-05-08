import dotenv from 'dotenv'

dotenv.config()

export const env = {
  // Server
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  apiUrl: process.env.API_URL || 'http://localhost:3000',

  // Database
  databaseUrl: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/daily_task_tracker_dev',
  dbHost: process.env.DB_HOST || 'localhost',
  dbPort: parseInt(process.env.DB_PORT || '5432', 10),
  dbUser: process.env.DB_USER || 'user',
  dbPassword: process.env.DB_PASSWORD || 'password',
  dbName: process.env.DB_NAME || 'daily_task_tracker_dev',

  // Redis
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',

  // JWT
  jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-at-least-32-bytes-long',
  jwtAlgorithm: process.env.JWT_ALGORITHM || 'HS256',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',

  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',
} as const

if (env.jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long')
}
