import api from './api'

export type TripSummary = {
  id: string
  name: string
  destination: string
  startDate: string
  endDate: string
  description?: string
  isPublic: boolean
  accent: 'cyan' | 'violet' | 'fuchsia'
}

export async function getMyTrips() {
  const { data } = await api.get<TripSummary[]>('/api/trips')
  return data
}

export async function createTrip(payload: { name: string; destination?: string; startDate: string; endDate: string; description?: string }) {
  const { data } = await api.post<{ id: string }>('/api/trips', payload)
  return data
}

export async function deleteTrip(id: string) {
  await api.delete(`/api/trips/${id}`)
}
