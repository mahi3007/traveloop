import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useState } from 'react'
import AnimatedBackground from '../components/auth/AnimatedBackground'
import AddActivityModal from '../components/itinerary/AddActivityModal'
import AddCityModal from '../components/itinerary/AddCityModal'
import CityCard from '../components/itinerary/CityCard'
import ItineraryRouteFlow from '../components/itinerary/ItineraryRouteFlow'
import PageTransition from '../components/ui/PageTransition'
import AppLayout from '../layouts/AppLayout'
import type { ActivityMock, CityMock } from '../lib/itineraryMock'
import { mockItinerary } from '../lib/itineraryMock'

// ── Sortable wrapper ──────────────────────────────────────────────────────────
function SortableCityCard({
  city,
  index,
  onUpdateActivity,
  onDeleteActivity,
  onAddActivity,
  onDeleteCity,
  onUpdateCity,
}: {
  city: CityMock
  index: number
  onUpdateActivity: (cityId: string, updated: ActivityMock) => void
  onDeleteActivity: (cityId: string, activityId: string) => void
  onAddActivity: (cityId: string, dayIndex: number) => void
  onDeleteCity: (cityId: string) => void
  onUpdateCity: (updated: CityMock) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: city.id,
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    position: 'relative',
  }

  return (
    <div ref={setNodeRef} style={style}>
      <CityCard
        city={city}
        index={index}
        dragHandleProps={{ ...attributes, ...listeners }}
        isDragging={isDragging}
        onUpdateActivity={onUpdateActivity}
        onDeleteActivity={onDeleteActivity}
        onAddActivity={onAddActivity}
        onDeleteCity={onDeleteCity}
        onUpdateCity={onUpdateCity}
      />
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ItineraryBuilder() {
  const [itinerary, setItinerary] = useState(mockItinerary)
  const [showAddCity, setShowAddCity] = useState(false)
  const [addActivityTarget, setAddActivityTarget] = useState<{
    cityId: string
    dayIndex: number
  } | null>(null)
  const [activeDragId, setActiveDragId] = useState<string | null>(null)
  const [itineraryName, setItineraryName] = useState(itinerary.name)
  const [editingName, setEditingName] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  // ── Derived ──────────────────────────────────────────────────────────────────
  const cityChips = itinerary.cities.map((c) => ({
    id: c.id,
    label: c.city,
    sublabel: c.country,
    accent: c.accent,
  }))

  const activeDragCity = activeDragId
    ? itinerary.cities.find((c) => c.id === activeDragId) ?? null
    : null

  const totalActivities = itinerary.cities.reduce((sum, c) => sum + c.activities.length, 0)
  const totalDays = itinerary.cities.reduce((sum, c) => {
    const s = new Date(`${c.startDate}T00:00:00`)
    const e = new Date(`${c.endDate}T00:00:00`)
    return sum + Math.max(1, Math.round((e.getTime() - s.getTime()) / 86_400_000))
  }, 0)

  // ── City CRUD ────────────────────────────────────────────────────────────────
  const handleAddCity = useCallback((city: Omit<CityMock, 'activities'>) => {
    setItinerary((prev) => ({
      ...prev,
      cities: [...prev.cities, { ...city, activities: [] }],
    }))
  }, [])

  const handleDeleteCity = useCallback((cityId: string) => {
    setItinerary((prev) => ({
      ...prev,
      cities: prev.cities.filter((c) => c.id !== cityId),
    }))
  }, [])

  const handleUpdateCity = useCallback((updated: CityMock) => {
    setItinerary((prev) => ({
      ...prev,
      cities: prev.cities.map((c) => (c.id === updated.id ? updated : c)),
    }))
  }, [])

  // ── Activity CRUD ─────────────────────────────────────────────────────────────
  const handleUpdateActivity = useCallback((cityId: string, updated: ActivityMock) => {
    setItinerary((prev) => ({
      ...prev,
      cities: prev.cities.map((c) =>
        c.id === cityId
          ? { ...c, activities: c.activities.map((a) => (a.id === updated.id ? updated : a)) }
          : c,
      ),
    }))
  }, [])

  const handleDeleteActivity = useCallback((cityId: string, activityId: string) => {
    setItinerary((prev) => ({
      ...prev,
      cities: prev.cities.map((c) =>
        c.id === cityId
          ? { ...c, activities: c.activities.filter((a) => a.id !== activityId) }
          : c,
      ),
    }))
  }, [])

  const handleAddActivityRequest = useCallback((cityId: string, dayIndex: number) => {
    setAddActivityTarget({ cityId, dayIndex })
  }, [])

  const handleAddActivity = useCallback(
    (activity: Omit<ActivityMock, 'id'>) => {
      if (!addActivityTarget) return
      const { cityId } = addActivityTarget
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
    },
    [addActivityTarget],
  )

  // ── Drag-and-drop ─────────────────────────────────────────────────────────────
  function handleDragStart(event: DragStartEvent) {
    setActiveDragId(String(event.active.id))
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveDragId(null)
    if (!over || active.id === over.id) return
    setItinerary((prev) => {
      const oldIndex = prev.cities.findIndex((c) => c.id === active.id)
      const newIndex = prev.cities.findIndex((c) => c.id === over.id)
      if (oldIndex === -1 || newIndex === -1) return prev
      return { ...prev, cities: arrayMove(prev.cities, oldIndex, newIndex) }
    })
  }

  // ── Name editing ──────────────────────────────────────────────────────────────
  function saveItineraryName() {
    const n = itineraryName.trim()
    if (!n) return
    setItinerary((prev) => ({ ...prev, name: n }))
    setEditingName(false)
  }

  const addActivityCity = addActivityTarget
    ? itinerary.cities.find((c) => c.id === addActivityTarget.cityId)
    : null

  return (
    <AppLayout title="Itinerary Builder">
      <div className="relative">
        <AnimatedBackground />

        <PageTransition className="relative grid gap-6">
          {/* ── Page header ── */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="grid gap-4 md:grid-cols-12"
          >
            <div className="md:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-glass bg-white/[0.06] px-3 py-1 text-xs text-slate-200/90">
                <span className="h-2 w-2 rounded-full bg-fuchsia-300/70" />
                itinerary builder
              </div>

              {editingName ? (
                <div className="mt-4 flex items-center gap-3">
                  <input
                    className="tl-input text-2xl font-semibold"
                    value={itineraryName}
                    onChange={(e) => setItineraryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveItineraryName()
                      if (e.key === 'Escape') setEditingName(false)
                    }}
                    autoFocus
                  />
                  <button type="button" onClick={saveItineraryName} className="tl-btn tl-btn-primary px-3 py-2 text-sm">
                    Save
                  </button>
                  <button type="button" onClick={() => setEditingName(false)} className="tl-btn px-3 py-2 text-sm">
                    ✕
                  </button>
                </div>
              ) : (
                <h1
                  className="mt-4 cursor-pointer text-3xl font-semibold leading-tight hover:opacity-80 transition-opacity"
                  onClick={() => setEditingName(true)}
                  title="Click to rename"
                >
                  {itinerary.name}
                  <span className="ml-2 text-lg text-slate-600">✎</span>
                </h1>
              )}

              <p className="mt-2 text-sm text-slate-400">
                Drag cities to reorder • click dates to edit • add activities per day
              </p>
            </div>

            {/* Stats */}
            <div className="md:col-span-4">
              <div className="glass rounded-2xl p-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <div className="text-2xl font-semibold">{itinerary.cities.length}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Cities</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold">{totalDays}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Days</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold">{totalActivities}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Activities</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── Route Flow ── */}
          {itinerary.cities.length > 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.06 }}
            >
              <ItineraryRouteFlow cities={cityChips} />
            </motion.div>
          ) : null}

          {/* ── City list header ── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="flex items-center justify-between"
          >
            <div>
              <div className="text-sm font-semibold">Cities & Timeline</div>
              <div className="text-xs text-slate-500">
                {itinerary.cities.length === 0
                  ? 'No cities yet — add one to get started'
                  : `${itinerary.cities.length} cit${itinerary.cities.length === 1 ? 'y' : 'ies'}`}
              </div>
            </div>
            <motion.button
              type="button"
              onClick={() => setShowAddCity(true)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="tl-btn tl-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
            >
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M8 1v14M1 8h14" />
              </svg>
              Add City
            </motion.button>
          </motion.div>

          {/* ── Drag-and-drop city list ── */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={itinerary.cities.map((c) => c.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="grid gap-4">
                <AnimatePresence>
                  {itinerary.cities.length === 0 ? (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="glass rounded-3xl px-8 py-16 text-center"
                    >
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-3xl">
                        ✈️
                      </div>
                      <div className="text-lg font-semibold">Your itinerary is empty</div>
                      <div className="mt-2 text-sm text-slate-400">
                        Click <span className="text-slate-200 font-medium">Add City</span> to start building your journey.
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAddCity(true)}
                        className="mt-6 tl-btn tl-btn-primary px-6 py-2.5 text-sm"
                      >
                        Add your first city
                      </button>
                    </motion.div>
                  ) : (
                    itinerary.cities.map((city, index) => (
                      <SortableCityCard
                        key={city.id}
                        city={city}
                        index={index}
                        onUpdateActivity={handleUpdateActivity}
                        onDeleteActivity={handleDeleteActivity}
                        onAddActivity={handleAddActivityRequest}
                        onDeleteCity={handleDeleteCity}
                        onUpdateCity={handleUpdateCity}
                      />
                    ))
                  )}
                </AnimatePresence>
              </div>
            </SortableContext>

            {/* Drag overlay */}
            <DragOverlay>
              {activeDragCity ? (
                <div className="opacity-80 scale-105 shadow-2xl">
                  <div className="glass rounded-2xl p-4 ring-1 ring-white/20">
                    <div className="text-sm font-semibold">{activeDragCity.city}</div>
                    <div className="text-[11px] text-slate-400">{activeDragCity.country}</div>
                  </div>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </PageTransition>
      </div>

      {/* ── Modals ── */}
      <AddCityModal
        open={showAddCity}
        onClose={() => setShowAddCity(false)}
        onAdd={handleAddCity}
      />

      <AddActivityModal
        open={addActivityTarget !== null}
        cityName={addActivityCity?.city ?? ''}
        dayIndex={addActivityTarget?.dayIndex ?? 0}
        dayLabel={`Day ${(addActivityTarget?.dayIndex ?? 0) + 1}`}
        onClose={() => setAddActivityTarget(null)}
        onAdd={handleAddActivity}
      />
    </AppLayout>
  )
}
