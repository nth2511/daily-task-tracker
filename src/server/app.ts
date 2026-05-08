import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { authRoutes } from './routes/authRoutes.js'
import { errorHandler } from './middleware/errorHandler.js'
import { requestLogger } from './middleware/requestLogger.js'
import { securityHeaders } from './middleware/securityHeaders.js'

export function createApp() {
  const app = express()

  // Trust proxy
  app.set('trust proxy', 1)

  // Middleware
  app.use(requestLogger)
  app.use(helmet())
  app.use(securityHeaders)
  app.use(cors({
    origin: process.env.VITE_API_URL || 'http://localhost:5173',
    credentials: true,
  }))
  app.use(express.json())

  // Routes
  app.use('/auth', authRoutes)

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  // Error handler (must be last)
  app.use(errorHandler)

  return app
}
