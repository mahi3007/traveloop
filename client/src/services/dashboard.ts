import api from './api'

export type DashboardSummary = {
  tripsPlanned: number
  upcomingTrips: Array<{ name: string; startDate: string }>
  activitySeries: Array<{ day: string; score: number }>
}

export async function getDashboardSummary() {
  const { data } = await api.get<DashboardSummary>('/api/dashboard')
  return data
}
