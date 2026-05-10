import type { PrismaClient } from '@prisma/client'
import { Router } from 'express'
import { z } from 'zod'
import { signAuthToken } from '../lib/jwt'
import { hashPassword, verifyPassword } from '../lib/password'
import { requireAuth } from '../middleware/requireAuth'

const SignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).optional(),
})

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export function createAuthRouter(prisma: PrismaClient) {
  const router = Router()

  router.get('/me', requireAuth, async (req, res) => {
    const userId = req.auth!.userId
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    })

    if (!user) {
      return res.status(401).json({ message: 'Invalid session' })
    }

    return res.json({ user })
  })

  router.post('/signup', async (req, res) => {
    const parsed = SignupSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid signup payload' })
    }

    const { email, password, name } = parsed.data

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return res.status(409).json({ message: 'Email already in use' })
    }

    const passwordHash = await hashPassword(password)

    const user = await prisma.user.create({
      data: { email, name: name ?? null, passwordHash },
      select: { id: true, email: true, name: true },
    })

    const token = signAuthToken({ userId: user.id, email: user.email })

    return res.status(201).json({ token, user })
  })

  router.post('/login', async (req, res) => {
    const parsed = LoginSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid login payload' })
    }

    const { email, password } = parsed.data

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const ok = await verifyPassword(password, user.passwordHash)
    if (!ok) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const token = signAuthToken({ userId: user.id, email: user.email })

    return res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    })
  })

  return router
}
