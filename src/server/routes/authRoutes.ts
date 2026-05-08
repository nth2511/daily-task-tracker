import { Router, Request, Response, NextFunction } from 'express'
import Joi from 'joi'
import { authService } from '../../services/authService.js'
import { AppError } from '../middleware/errorHandler.js'
import { LoginRequest, LogoutRequest } from '../../types/auth.js'

export const authRoutes = Router()

// Validation schemas
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
  rememberMe: Joi.boolean().optional().default(false),
})

function validate(schema: Joi.ObjectSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false })

    if (error) {
      const errors = error.details.reduce(
        (acc, detail) => {
          const key = detail.path.join('.')
          acc[key] = detail.message
          return acc
        },
        {} as Record<string, string>,
      )

      throw new AppError('Validation failed', 400, errors)
    }

    req.body = value
    next()
  }
}

// POST /auth/login
authRoutes.post('/login', validate(loginSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, rememberMe } = req.body as LoginRequest

    const { accessToken, user, refreshToken, refreshTokenExpiry } = await authService.login(
      email,
      password,
      rememberMe,
    )

    // Set refresh token cookie
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: refreshTokenExpiry.getTime() > 0 ? refreshTokenExpiry.getTime() - Date.now() : undefined,
      path: '/',
    })

    res.json({
      accessToken,
      user,
    })
  } catch (err) {
    next(err)
  }
})

// POST /auth/logout
authRoutes.post('/logout', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.cookies.refresh_token

    if (refreshToken) {
      await authService.logout(refreshToken)
    }

    // Clear cookie
    res.clearCookie('refresh_token', { httpOnly: true, sameSite: 'strict', path: '/' })

    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

// POST /auth/refresh
authRoutes.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.cookies.refresh_token

    if (!refreshToken) {
      throw new AppError('Unauthorized', 401)
    }

    const { accessToken } = await authService.refresh(refreshToken)

    res.json({ accessToken })
  } catch (err) {
    next(err)
  }
})
