import jwt from 'jsonwebtoken'
import { env } from './env'

export type AuthTokenPayload = {
  sub: string
  email: string
}

export function signAuthToken(input: { userId: string; email: string }) {
  return jwt.sign(
    { sub: input.userId, email: input.email } satisfies AuthTokenPayload,
    env.JWT_SECRET,
    { expiresIn: '7d' },
  )
}

export function verifyAuthToken(token: string) {
  return jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload
}
