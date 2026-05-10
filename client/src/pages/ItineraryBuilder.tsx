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
import { accentClasses } from '../components/itinerary/itineraryStyles'
import PageTransition from '../components/ui/PageTransition'
import AppLayout from '../layouts/AppLayout'
import type { ActivityMock, CityMock } from '../lib/itineraryMock'
import { mockItinerary } from '../lib/itineraryMock'

// ── Page-level animation variants ────────────────────────────────────────────
const pageVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, duration: 0.25 },
  },
} as const

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' as const } },
} as const

const cityListVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
} as const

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
    transition: transition ?? undefined,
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

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({
  value,
  label,
  accent,
}: {
  value: number | string
  label: string
  accent: 'cyan' | 'violet' | 'fuchsia'
}) {
  const a = accentClasses(accent)
  return (
    <motion.div
      variants={sectionVariants}
      whileHover={{ y: -3, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 380, damping: 24 }}
      className={`relative overflow-hidden glass rounded-2xl p-4 ring-1 ${a.ring}`}
    >
      <div className={`absolute -right-6 -top-6 h-20 w-20 rounded-full blur-2xl ${a.glow}`} />
      <div className="relative text-center">
        <motion.div
          key={String(value)}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="text-2xl font-semibold"
        >
          {value}
        </motion.div>
        <div className="mt-0.5 text-[11px] text-slate-400">{label}</div>
      </div>
    </motion.div>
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
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  )

  // ── Derived ──────────────────────────────────────────────────────────────────
  const cityChips = itinerary.cities.map((c) => ({
    id: c.id,
    label: c.city,
    sublabel: c.country,
    accent: c.accent,
    startDate: c.startDate,
    endDate: c.endDate,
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

        <PageTransition className="relative">
          <motion.div
            variants={pageVariants}
            initial="hidden"
            animate="show"
            className="grid gap-6"
          >
            {/* ── Page header ── */}
            <motion.div variants={sectionVariants} className="grid gap-4 md:grid-cols-12">
              <div className="md:col-span-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-glass bg-white/[0.06] px-3 py-1 text-xs text-slate-200/90">
                  <motion.span
                    className="h-2 w-2 rounded-full bg-fuchsia-300/70"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  itinerary builder
                </div>

                {editingName ? (
                  <div className="mt-4 flex items-center gap-3">
                    <input
                      className="tl-input text-xl font-semibold sm:text-2xl"
                      value={itineraryName}
                      onChange={(e) => setItineraryName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveItineraryName()
                        if (e.key === 'Escape') setEditingName(false)
                      }}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={saveItineraryName}
                      className="tl-btn tl-btn-primary px-3 py-2 text-sm"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingName(false)}
                      className="tl-btn px-3 py-2 text-sm"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <motion.h1
                    className="mt-4 cursor-pointer text-2xl font-semibold leading-tight transition-opacity hover:opacity-75 sm:text-3xl"
                    onClick={() => setEditingName(true)}
                    title="Click to rename"
                    whileHover={{ x: 2 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                  >
                    {itinerary.name}
                    <span className="ml-2 text-base text-slate-600">✎</span>
                  </motion.h1>
                )}

                <p className="mt-2 text-sm text-slate-400">
                  Drag cities to reorder · click dates to edit · add activities per day
                </p>
              </div>

              {/* Stat cards */}
              <div className="md:col-span-4">
                <motion.div
                  variants={pageVariants}
                  className="grid grid-cols-3 gap-2 sm:gap-3"
                >
                  <StatCard value={itinerary.cities.length} label="Cities" accent="cyan" />
                  <StatCard value={totalDays} label="Days" accent="violet" />
                  <StatCard value={totalActivities} label="Activities" accent="fuchsia" />
                </motion.div>
              </div>
            </motion.div>

            {/* ── Route Flow ── */}
            <motion.div variants={sectionVariants}>
              <ItineraryRouteFlow cities={cityChips} />
            </motion.div>

            {/* ── City list header ── */}
            <motion.div
              variants={sectionVariants}
              className="flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-semibold">Cities &amp; Timeline</div>
                <div className="text-xs text-slate-500">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={itinerary.cities.length}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                    >
                      {itinerary.cities.length === 0
                        ? 'No cities yet — add one to get started'
                        : `${itinerary.cities.length} cit${itinerary.cities.length === 1 ? 'y' : 'ies'}`}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>
              <motion.button
                type="button"
                onClick={() => setShowAddCity(true)}
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                className="tl-btn tl-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M8 1v14M1 8h14" />
                </svg>
                <span className="hidden sm:inline">Add City</span>
                <span className="sm:hidden">Add</span>
              </motion.button>
            </motion.div>

            {/* ── Drag-and-drop city list ── */}
            <motion.div variants={sectionVariants}>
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
                  <AnimatePresence mode="popLayout">
                    {itinerary.cities.length === 0 ? (
                      <motion.div
                        key="empty"
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.3 }}
                        className="glass rounded-3xl px-8 py-16 text-center"
                      >
                        {/* Animated globe icon */}
                        <motion.div
                          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-3xl"
                          animate={{ y: [0, -6, 0] }}
                          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                        >
                          ✈️
                        </motion.div>
                        <div className="text-lg font-semibold">Your itinerary is empty</div>
                        <div className="mt-2 text-sm text-slate-400">
                          Click{' '}
                          <span className="font-medium text-slate-200">Add City</span>{' '}
                          to start building your journey.
                        </div>
                        <motion.button
                          type="button"
                          onClick={() => setShowAddCity(true)}
                          whileHover={{ scale: 1.04, y: -2 }}
                          whileTap={{ scale: 0.96 }}
                          className="mt-6 tl-btn tl-btn-primary px-6 py-2.5 text-sm"
                        >
                          Add your first city
                        </motion.button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="list"
                        variants={cityListVariants}
                        initial="hidden"
                        animate="show"
                        className="grid gap-4"
                      >
                        {itinerary.cities.map((city, index) => (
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
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </SortableContext>

                {/* ── Rich drag overlay ── */}
                <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.18,0.67,0.6,1.22)' }}>
                  {activeDragCity ? (
                    <motion.div
                      initial={{ scale: 1 }}
                      animate={{ scale: 1.04, rotate: 0.8 }}
                      className="glass rounded-2xl p-4 shadow-2xl ring-2 ring-white/20"
                      style={{ cursor: 'grabbing' }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${
                            accentClasses(activeDragCity.accent).text
                          }`}
                          style={{
                            background:
                              activeDragCity.accent === 'cyan'
                                ? 'rgba(56,189,248,0.18)'
                                : activeDragCity.accent === 'violet'
                                  ? 'rgba(167,139,250,0.18)'
                                  : 'rgba(217,70,239,0.18)',
                          }}
                        >
                          ⠿
                        </div>
                        <div>
                          <div className="text-sm font-semibold">{activeDragCity.city}</div>
                          <div className="text-[11px] text-slate-400">{activeDragCity.country}</div>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </DragOverlay>
              </DndContext>
            </motion.div>
          </motion.div>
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
