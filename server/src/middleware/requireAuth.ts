import type { RequestHandler } from 'express'
import { verifyAuthToken } from '../lib/jwt'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: {
        userId: string
        email: string
      }
    }
  }
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const header = req.header('authorization')
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing Authorization header' })
  }

  const token = header.slice('Bearer '.length)
  try {
    const payload = verifyAuthToken(token)
    req.auth = { userId: payload.sub, email: payload.email }
    return next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}
