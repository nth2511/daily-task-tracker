import { Request, Response, NextFunction } from 'express'

export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  // HSTS
  res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')

  // MIME type sniffing
  res.set('X-Content-Type-Options', 'nosniff')

  // Clickjacking
  res.set('X-Frame-Options', 'DENY')

  // XSS
  res.set('X-XSS-Protection', '1; mode=block')

  // CSP
  res.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'",
  )

  next()
}
