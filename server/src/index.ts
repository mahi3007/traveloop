import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './lib/env'
import { createAuthRouter } from './routes/auth'
import { createDashboardRouter } from './routes/dashboard'
import { createTripsRouter } from './routes/trips'

const prisma = new PrismaClient()

async function main() {
  const app = express()

  app.use(helmet())
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    }),
  )
  app.use(express.json())
  app.use(morgan('dev'))

  app.get('/health', (_req, res) => res.json({ ok: true }))

  app.use('/api/auth', createAuthRouter(prisma))
  app.use('/api', createDashboardRouter(prisma))
  app.use('/api/trips', createTripsRouter(prisma))

  app.use((req, res) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` })
  })

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: any, _req: any, res: any, _next: any) => {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  })

  app.listen(env.PORT, () => {
    console.log(`Traveloop API listening on http://localhost:${env.PORT}`)
  })
}

main().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
