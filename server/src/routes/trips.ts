import type { PrismaClient } from '@prisma/client'
import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../middleware/requireAuth'

const createTripSchema = z.object({
  name: z.string().min(1),
  destination: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  description: z.string().optional(),
})

export function createTripsRouter(prisma: PrismaClient) {
  const router = Router()

  router.use(requireAuth)

  router.get('/', async (req, res) => {
    const userId = req.auth!.userId
    const trips = await prisma.trip.findMany({
      where: { userId },
      orderBy: { startDate: 'asc' },
      include: {
        stops: {
          include: { city: true }
        }
      }
    })

    const enriched = trips.map(t => ({
      id: t.id,
      name: t.name,
      description: t.description,
      destination: t.stops[0]?.city?.country || 'Multiple',
      startDate: t.startDate.toISOString().slice(0, 10),
      endDate: t.endDate.toISOString().slice(0, 10),
      isPublic: t.isPublic,
      accent: t.stops[0]?.city?.accent || 'cyan'
    }))

    return res.json(enriched)
  })

  router.post('/', async (req, res) => {
    const userId = req.auth!.userId
    const parsed = createTripSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid data' })
    }

    const { name, startDate, endDate, description } = parsed.data

    const trip = await prisma.trip.create({
      data: {
        userId,
        name,
        description,
        startDate: new Date(`${startDate}T00:00:00.000Z`),
        endDate: new Date(`${endDate}T00:00:00.000Z`),
      }
    })

    return res.status(201).json(trip)
  })

  router.delete('/:id', async (req, res) => {
    const userId = req.auth!.userId
    const { id } = req.params

    const trip = await prisma.trip.findUnique({ where: { id } })
    if (!trip || trip.userId !== userId) {
      return res.status(404).json({ message: 'Trip not found' })
    }

    await prisma.trip.delete({ where: { id } })
    return res.status(204).send()
  })

  return router
}
