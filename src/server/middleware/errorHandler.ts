import { Request, Response, NextFunction } from 'express'
import { env } from '../../config/env.js'

class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number,
    public details?: unknown,
  ) {
    super(message)
    Object.setPrototypeOf(this, AppError.prototype)
  }
}

export function errorHandler(
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    const statusCode = err.statusCode
    const message = err.message

    if (env.nodeEnv === 'development') {
      console.error('AppError:', { statusCode, message, details: err.details })
    }

    if (statusCode === 400) {
      return res.status(400).json({
        errors: err.details,
      })
    }

    return res.status(statusCode).json({
      error: message,
    })
  }

  // Unhandled error
  console.error('Unhandled error:', err)
  res.status(500).json({
    error: 'Internal server error',
  })
}

export { AppError }
