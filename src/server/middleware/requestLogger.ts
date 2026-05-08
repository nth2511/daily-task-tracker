import { Request, Response, NextFunction } from 'express'
import { env } from '../../config/env.js'

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const startTime = Date.now()
  const correlationId = req.header('x-correlation-id') || crypto.randomUUID()

  req.id = correlationId

  const originalSend = res.send

  res.send = function (data: unknown) {
    const duration = Date.now() - startTime

    if (env.nodeEnv === 'development' && req.path !== '/health') {
      console.log(`[${correlationId}] ${req.method} ${req.path} ${res.statusCode} ${duration}ms`)
    }

    res.send = originalSend
    return originalSend.call(this, data)
  }

  next()
}

// Extend Express Request type to include id
declare global {
  namespace Express {
    interface Request {
      id?: string
    }
  }
}
