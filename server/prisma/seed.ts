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

  const existingTrips = await prisma.trip.count({ where: { userId: user.id } })
  if (existingTrips === 0) {
    await prisma.trip.createMany({
      data: [
        {
          userId: user.id,
          name: 'Tokyo Loop',
          startDate: new Date('2026-06-14T00:00:00.000Z'),
          endDate: new Date('2026-06-23T00:00:00.000Z'),
        },
        {
          userId: user.id,
          name: 'Reykjavík Aurora',
          startDate: new Date('2026-09-03T00:00:00.000Z'),
          endDate: new Date('2026-09-10T00:00:00.000Z'),
        },
      ],
    })
  }

  console.log('Seeded demo user:', email)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
