import type { PrismaClient } from '@prisma/client'
import { Router } from 'express'
import { requireAuth } from '../middleware/requireAuth'

export function createDashboardRouter(prisma: PrismaClient) {
  const router = Router()

  router.get('/dashboard', requireAuth, async (req, res) => {
    const userId = req.auth!.userId

    const tripsPlanned = await prisma.trip.count({ where: { userId } })
    const upcomingTrips = await prisma.trip.findMany({
      where: { userId },
      orderBy: { startDate: 'asc' },
      take: 6,
      select: { name: true, startDate: true },
    })

    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const activitySeries = dayNames.map((day, i) => ({
      day,
      score: 35 + ((i * 13 + userId.length) % 55),
    }))

    return res.json({
      tripsPlanned,
      upcomingTrips: upcomingTrips.map((t) => ({
        name: t.name,
        startDate: t.startDate.toISOString().slice(0, 10),
      })),
      activitySeries,
    })
  })

  return router
}
