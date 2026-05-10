import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/lib/password'

const prisma = new PrismaClient()

async function main() {
  const email = 'demo@traveloop.app'
  const password = 'Password123!'

  const passwordHash = await hashPassword(password)

  const user = await prisma.user.upsert({
    where: { email },
    update: { name: 'Demo Traveler', passwordHash },
    create: { email, name: 'Demo Traveler', passwordHash },
    select: { id: true },
  })

  // Create some cities
  const tokyo = await prisma.city.create({
    data: { name: 'Tokyo', country: 'Japan', vibe: 'Neon & Temples', popular: true, accent: 'cyan' }
  })
  const kyoto = await prisma.city.create({
    data: { name: 'Kyoto', country: 'Japan', vibe: 'Traditional', popular: true, accent: 'violet' }
  })

  const existingTrips = await prisma.trip.count({ where: { userId: user.id } })
  if (existingTrips === 0) {
    const trip = await prisma.trip.create({
      data: {
        userId: user.id,
        name: 'Japan Loop',
        startDate: new Date('2026-06-14T00:00:00.000Z'),
        endDate: new Date('2026-06-23T00:00:00.000Z'),
        budgetTotal: 2600,
        stops: {
          create: [
            {
              cityId: tokyo.id,
              startDate: new Date('2026-06-14T00:00:00.000Z'),
              endDate: new Date('2026-06-18T00:00:00.000Z'),
              order: 0,
              budget: 1500,
              activities: {
                create: [
                  { title: 'Shibuya Crossing', tag: 'Culture', cost: 0, dayIndex: 0 },
                  { title: 'Sushi Dinner', tag: 'Food', cost: 120, dayIndex: 0 },
                ]
              }
            },
            {
              cityId: kyoto.id,
              startDate: new Date('2026-06-18T00:00:00.000Z'),
              endDate: new Date('2026-06-23T00:00:00.000Z'),
              order: 1,
              budget: 1100,
            }
          ]
        }
      },
    })
  }

  console.log('Seeded demo user and trips:', email)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
