import { useContext } from 'react'
import { ItineraryContext } from '../providers/ItineraryProvider'

export function useItinerary() {
  const ctx = useContext(ItineraryContext)
  if (!ctx) throw new Error('useItinerary must be used inside <ItineraryProvider>')
  return ctx
}
