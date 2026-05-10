export type ActivityMock = {
  id: string
  title: string
  time: string
  notes?: string
  dayIndex: number
  tag: 'Food' | 'Culture' | 'Nature' | 'Transit' | 'Night'
}

export type CityMock = {
  id: string
  city: string
  country: string
  startDate: string
  endDate: string
  accent: 'cyan' | 'violet' | 'fuchsia'
  activities: ActivityMock[]
}

export type ItineraryMock = {
  id: string
  name: string
  cities: CityMock[]
}

export const mockActivityLibrary: Array<{
  title: string
  time: string
  tag: ActivityMock['tag']
  notes?: string
}> = [
  { title: 'Sunrise viewpoint', time: '06:30', tag: 'Nature', notes: 'Bring a light jacket.' },
  { title: 'Street food crawl', time: '12:15', tag: 'Food', notes: 'Save room for dessert.' },
  { title: 'Museum circuit', time: '14:30', tag: 'Culture', notes: 'Buy tickets online.' },
  { title: 'Old town walk', time: '17:10', tag: 'Culture' },
  { title: 'Night market', time: '20:40', tag: 'Night' },
  { title: 'Rail transfer', time: '10:05', tag: 'Transit', notes: 'Seat 12A • platform 6.' },
]

export const mockCityLibrary: Array<{
  city: string
  country: string
  accent: CityMock['accent']
}> = [
  { city: 'Tokyo', country: 'Japan', accent: 'cyan' },
  { city: 'Kyoto', country: 'Japan', accent: 'violet' },
  { city: 'Reykjavík', country: 'Iceland', accent: 'violet' },
  { city: 'Lisbon', country: 'Portugal', accent: 'fuchsia' },
  { city: 'Seoul', country: 'South Korea', accent: 'cyan' },
  { city: 'Marrakech', country: 'Morocco', accent: 'fuchsia' },
]

export const mockItinerary: ItineraryMock = {
  id: 'it_1',
  name: 'Demo Itinerary — Neon Loop',
  cities: [
    {
      id: 'c1',
      city: 'Tokyo',
      country: 'Japan',
      startDate: '2026-06-14',
      endDate: '2026-06-17',
      accent: 'cyan',
      activities: [
        { id: 'a1', title: 'Shibuya night walk', time: '20:30', dayIndex: 0, tag: 'Night' },
        { id: 'a2', title: 'TeamLab Planets', time: '13:40', dayIndex: 1, tag: 'Culture' },
        { id: 'a3', title: 'Tsukiji breakfast', time: '08:10', dayIndex: 2, tag: 'Food' },
      ],
    },
    {
      id: 'c2',
      city: 'Kyoto',
      country: 'Japan',
      startDate: '2026-06-17',
      endDate: '2026-06-20',
      accent: 'violet',
      activities: [
        { id: 'a4', title: 'Fushimi Inari hike', time: '07:20', dayIndex: 0, tag: 'Nature' },
        { id: 'a5', title: 'Gion lantern stroll', time: '19:50', dayIndex: 1, tag: 'Culture' },
        { id: 'a6', title: 'Kaiseki dinner', time: '18:45', dayIndex: 2, tag: 'Food' },
      ],
    },
    {
      id: 'c3',
      city: 'Lisbon',
      country: 'Portugal',
      startDate: '2026-06-20',
      endDate: '2026-06-23',
      accent: 'fuchsia',
      activities: [
        { id: 'a7', title: 'Tram 28 ride', time: '10:30', dayIndex: 0, tag: 'Culture' },
        { id: 'a8', title: 'Pastel tasting', time: '16:10', dayIndex: 1, tag: 'Food' },
        { id: 'a9', title: 'Rooftop sunset', time: '20:15', dayIndex: 2, tag: 'Night' },
      ],
    },
  ],
}
