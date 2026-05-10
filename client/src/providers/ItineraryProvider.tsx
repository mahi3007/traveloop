import { arrayMove } from '@dnd-kit/sortable'
import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import type { ActivityMock, CityMock, ItineraryMock } from '../lib/itineraryMock'
import { mockItinerary } from '../lib/itineraryMock'

// ── Context value shape ────────────────────────────────────────────────────────

export type ItineraryContextValue = {
  itinerary: ItineraryMock
  // City CRUD
  addCity: (city: Omit<CityMock, 'activities'>) => void
  deleteCity: (cityId: string) => void
  updateCity: (updated: CityMock) => void
  reorderCities: (activeId: string, overId: string) => void
  renameItinerary: (name: string) => void
  // Activity CRUD
  addActivity: (cityId: string, activity: Omit<ActivityMock, 'id'>) => void
  updateActivity: (cityId: string, updated: ActivityMock) => void
  deleteActivity: (cityId: string, activityId: string) => void
}

// eslint-disable-next-line react-refresh/only-export-components
export const ItineraryContext = createContext<ItineraryContextValue | null>(null)

// ── Provider ──────────────────────────────────────────────────────────────────

export default function ItineraryProvider({ children }: PropsWithChildren) {
  const [itinerary, setItinerary] = useState<ItineraryMock>(mockItinerary)

  // ── City operations ───────────────────────────────────────────────────────
  const addCity = useCallback((city: Omit<CityMock, 'activities'>) => {
    setItinerary((prev) => ({
      ...prev,
      cities: [...prev.cities, { ...city, activities: [] }],
    }))
  }, [])

  const deleteCity = useCallback((cityId: string) => {
    setItinerary((prev) => ({
      ...prev,
      cities: prev.cities.filter((c) => c.id !== cityId),
    }))
  }, [])

  const updateCity = useCallback((updated: CityMock) => {
    setItinerary((prev) => ({
      ...prev,
      cities: prev.cities.map((c) => (c.id === updated.id ? updated : c)),
    }))
  }, [])

  const reorderCities = useCallback((activeId: string, overId: string) => {
    setItinerary((prev) => {
      const oldIndex = prev.cities.findIndex((c) => c.id === activeId)
      const newIndex = prev.cities.findIndex((c) => c.id === overId)
      if (oldIndex === -1 || newIndex === -1) return prev
      return { ...prev, cities: arrayMove(prev.cities, oldIndex, newIndex) }
    })
  }, [])

  const renameItinerary = useCallback((name: string) => {
    setItinerary((prev) => ({ ...prev, name }))
  }, [])

  // ── Activity operations ───────────────────────────────────────────────────
  const addActivity = useCallback((cityId: string, activity: Omit<ActivityMock, 'id'>) => {
    setItinerary((prev) => ({
      ...prev,
      cities: prev.cities.map((c) =>
        c.id === cityId
          ? {
              ...c,
              activities: [
                ...c.activities,
                { ...activity, id: `a_${crypto.randomUUID()}` },
              ],
            }
          : c,
      ),
    }))
  }, [])

  const updateActivity = useCallback((cityId: string, updated: ActivityMock) => {
    setItinerary((prev) => ({
      ...prev,
      cities: prev.cities.map((c) =>
        c.id === cityId
          ? { ...c, activities: c.activities.map((a) => (a.id === updated.id ? updated : a)) }
          : c,
      ),
    }))
  }, [])

  const deleteActivity = useCallback((cityId: string, activityId: string) => {
    setItinerary((prev) => ({
      ...prev,
      cities: prev.cities.map((c) =>
        c.id === cityId
          ? { ...c, activities: c.activities.filter((a) => a.id !== activityId) }
          : c,
      ),
    }))
  }, [])

  // ── Stable context value ──────────────────────────────────────────────────
  const value = useMemo<ItineraryContextValue>(
    () => ({
      itinerary,
      addCity,
      deleteCity,
      updateCity,
      reorderCities,
      renameItinerary,
      addActivity,
      updateActivity,
      deleteActivity,
    }),
    [
      itinerary,
      addCity,
      deleteCity,
      updateCity,
      reorderCities,
      renameItinerary,
      addActivity,
      updateActivity,
      deleteActivity,
    ],
  )

  return <ItineraryContext.Provider value={value}>{children}</ItineraryContext.Provider>
}
