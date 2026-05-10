import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import type { ActivityMock, CityMock } from '../../lib/itineraryMock'
import { accentClasses } from './itineraryStyles'
import DayTimeline from './DayTimeline'

type Props = {
  city: CityMock
  index: number
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>
  isDragging?: boolean
  onUpdateActivity: (cityId: string, updated: ActivityMock) => void
  onDeleteActivity: (cityId: string, activityId: string) => void
  onAddActivity: (cityId: string, dayIndex: number) => void
  onDeleteCity: (cityId: string) => void
  onUpdateCity: (updated: CityMock) => void
}

function daysBetween(start: string, end: string): number {
  const s = new Date(`${start}T00:00:00`)
  const e = new Date(`${end}T00:00:00`)
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / 86_400_000))
}

function addDays(base: string, days: number): string {
  const d = new Date(`${base}T00:00:00`)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function formatShort(iso: string) {
  const d = new Date(`${iso}T00:00:00`)
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: '2-digit' }).format(d)
}

function formatDateFull(iso: string) {
  const d = new Date(`${iso}T00:00:00`)
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(d)
}

const contentVariants = {
  collapsed: { height: 0, opacity: 0 },
  expanded: { height: 'auto', opacity: 1, transition: { duration: 0.28, ease: 'easeInOut' as const } },
  exit: { height: 0, opacity: 0, transition: { duration: 0.22, ease: 'easeInOut' as const } },
} as const

const dayListVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
} as const

const dayItemVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
} as const

export default function CityCard({
  city,
  index,
  dragHandleProps,
  isDragging,
  onUpdateActivity,
  onDeleteActivity,
  onAddActivity,
  onDeleteCity,
  onUpdateCity,
}: Props) {
  const a = accentClasses(city.accent)
  const [expanded, setExpanded] = useState(true)
  const [editingDates, setEditingDates] = useState(false)
  const [draftStart, setDraftStart] = useState(city.startDate)
  const [draftEnd, setDraftEnd] = useState(city.endDate)

  const days = useMemo(() => {
    const n = daysBetween(city.startDate, city.endDate)
    return Array.from({ length: n }, (_, i) => ({
      dayIndex: i,
      date: addDays(city.startDate, i),
      label: `Day ${i + 1}`,
      activities: city.activities.filter((act) => act.dayIndex === i),
    }))
  }, [city.startDate, city.endDate, city.activities])

  const totalActivities = city.activities.length

  function saveDates() {
    if (!draftStart || !draftEnd || draftStart > draftEnd) return
    onUpdateCity({ ...city, startDate: draftStart, endDate: draftEnd })
    setEditingDates(false)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.99 }}
      animate={{
        opacity: isDragging ? 0.55 : 1,
        y: 0,
        scale: isDragging ? 1.025 : 1,
        boxShadow: isDragging
          ? '0 24px 48px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.12)'
          : undefined,
      }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      whileHover={isDragging ? undefined : { y: -2 }}
      transition={{ duration: 0.25, type: 'spring', stiffness: 280, damping: 28 }}
      className={`rounded-[1.25rem] border border-white/[0.04] bg-white/[0.02] overflow-hidden hover:border-white/[0.08] transition-colors`}
    >
      {/* Accent glow strip */}
      <div
        className={`h-0.5 w-full ${
          city.accent === 'cyan'
            ? 'bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent'
            : city.accent === 'violet'
              ? 'bg-gradient-to-r from-transparent via-violet-400/60 to-transparent'
              : 'bg-gradient-to-r from-transparent via-fuchsia-400/60 to-transparent'
        }`}
      />

      {/* ── Header ── */}
      <div className="flex flex-wrap items-start gap-3 p-4 sm:flex-nowrap sm:items-center">
        {/* Drag handle */}
        <div
          {...dragHandleProps}
          className="mt-1 flex shrink-0 cursor-grab flex-col gap-1 rounded-xl p-1.5 text-slate-700 hover:bg-white/[0.06] hover:text-slate-400 active:cursor-grabbing sm:mt-0"
          aria-label="Drag to reorder"
        >
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex gap-0.5">
              <div className="h-1 w-1 rounded-full bg-current" />
              <div className="h-1 w-1 rounded-full bg-current" />
            </div>
          ))}
        </div>

        {/* City badge number */}
        <motion.div
          layout
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ${a.ring} ${a.text}`}
          style={{
            background:
              city.accent === 'cyan'
                ? 'rgba(56,189,248,0.12)'
                : city.accent === 'violet'
                  ? 'rgba(167,139,250,0.12)'
                  : 'rgba(217,70,239,0.12)',
          }}
        >
          {index + 1}
        </motion.div>

        {/* City name + country + stats */}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <div className="text-sm font-semibold leading-tight">{city.city}</div>
            <div className="text-[11px] text-slate-500">{city.country}</div>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-slate-500">
              {days.length}d · {totalActivities} activit{totalActivities === 1 ? 'y' : 'ies'}
            </span>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:flex-nowrap">
          {/* Date editor */}
          {editingDates ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                type="date"
                className="tl-input w-32 py-1.5 text-xs"
                value={draftStart}
                max={draftEnd}
                onChange={(e) => setDraftStart(e.target.value)}
              />
              <span className="text-slate-600 text-xs">→</span>
              <input
                type="date"
                className="tl-input w-32 py-1.5 text-xs"
                value={draftEnd}
                min={draftStart}
                onChange={(e) => setDraftEnd(e.target.value)}
              />
              <button
                type="button"
                onClick={saveDates}
                className="tl-btn tl-btn-primary px-2.5 py-1.5 text-xs"
              >
                OK
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftStart(city.startDate)
                  setDraftEnd(city.endDate)
                  setEditingDates(false)
                }}
                className="tl-btn px-2.5 py-1.5 text-xs"
              >
                ✕
              </button>
            </div>
          ) : (
            <motion.button
              type="button"
              onClick={() => {
                setDraftStart(city.startDate)
                setDraftEnd(city.endDate)
                setEditingDates(true)
              }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors hover:bg-white/[0.08] ${a.badge}`}
            >
              {formatShort(city.startDate)} → {formatShort(city.endDate)}
            </motion.button>
          )}

          {/* Delete city */}
          <motion.button
            type="button"
            onClick={() => onDeleteCity(city.id)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="rounded-xl p-1.5 text-slate-600 transition-colors hover:bg-rose-400/10 hover:text-rose-300"
            aria-label={`Remove ${city.city}`}
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M3 4h10M6 4V2h4v2M5 4l1 9h4l1-9" />
            </svg>
          </motion.button>

          {/* Expand toggle */}
          <motion.button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="rounded-xl p-1.5 text-slate-600 transition-colors hover:text-slate-300"
            aria-label={expanded ? 'Collapse' : 'Expand'}
          >
            <motion.svg
              className="h-4 w-4"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              animate={{ rotate: expanded ? 0 : -90 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
            >
              <path d="M4 6l4 4 4-4" />
            </motion.svg>
          </motion.button>
        </div>
      </div>

      {/* ── Day-by-day timeline ── */}
      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            key="content"
            variants={contentVariants}
            initial="collapsed"
            animate="expanded"
            exit="exit"
            className="overflow-hidden"
          >
            <div className="border-t border-white/[0.05] px-4 pb-5 pt-4">
              <motion.div
                variants={dayListVariants}
                initial="hidden"
                animate="show"
                className="grid gap-6"
              >
                {days.map((day) => (
                  <motion.div key={day.dayIndex} variants={dayItemVariants}>
                    <DayTimeline
                      cityId={city.id}
                      dayIndex={day.dayIndex}
                      date={formatDateFull(day.date)}
                      dayLabel={day.label}
                      activities={day.activities}
                      onUpdateActivity={onUpdateActivity}
                      onDeleteActivity={onDeleteActivity}
                      onAddActivity={onAddActivity}
                    />
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  )
}
