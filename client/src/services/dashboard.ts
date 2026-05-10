import api from './api'

export type DashboardSummary = {
  tripsPlanned: number
  upcomingTrips: Array<{
    id: string
    name: string
    destination: string
    startDate: string
    endDate: string
    budgetTotal: number
    budgetSpent: number
    highlights: string[]
    accent: 'cyan' | 'fuchsia' | 'violet'
  }>
  popularDestinations: Array<{
    id: string
    name: string
    country: string
    vibe: string
    bestSeason: string
    accent: 'cyan' | 'fuchsia' | 'violet'
  }>
  activitySeries: Array<{ day: string; score: number }>
}

export async function getDashboardSummary() {
  const { data } = await api.get<DashboardSummary>('/api/dashboard')
  return data
}
