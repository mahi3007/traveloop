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
      include: {
        stops: {
          include: {
            city: true,
            activities: true,
          }
        }
      }
    })

    const enrichedTrips = upcomingTrips.map(t => {
      const destination = t.stops[0]?.city?.country || 'Unknown'
      const budgetSpent = t.stops.reduce((sum, stop) => sum + stop.activities.reduce((s, a) => s + a.cost, 0), 0)
      const highlights = t.stops.flatMap(s => s.activities).map(a => a.title).slice(0, 3)
      const accent = t.stops[0]?.city?.accent || 'cyan'
      return {
        id: t.id,
        name: t.name,
        destination,
        startDate: t.startDate.toISOString().slice(0, 10),
        endDate: t.endDate.toISOString().slice(0, 10),
        budgetTotal: t.budgetTotal || 0,
        budgetSpent,
        highlights,
        accent
      }
    })

    const popularCities = await prisma.city.findMany({
      where: { popular: true },
      take: 6
    })

    const popularDestinations = popularCities.map(c => ({
      id: c.id,
      name: c.name,
      country: c.country,
      vibe: c.vibe || 'Explore',
      bestSeason: 'Year-round',
      accent: c.accent
    }))

    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const activitySeries = dayNames.map((day, i) => ({
      day,
      score: 35 + ((i * 13 + userId.length) % 55),
    }))

    return res.json({
      tripsPlanned,
      upcomingTrips: enrichedTrips,
      popularDestinations,
      activitySeries,
    })
  })

  return router
}
