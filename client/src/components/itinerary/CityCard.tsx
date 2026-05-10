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

function formatDateFull(iso: string) {
  const d = new Date(`${iso}T00:00:00`)
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: '2-digit', year: 'numeric' }).format(d)
}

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

  function saveDates() {
    if (!draftStart || !draftEnd || draftStart > draftEnd) return
    onUpdateCity({ ...city, startDate: draftStart, endDate: draftEnd })
    setEditingDates(false)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: isDragging ? 0.65 : 1, y: 0, scale: isDragging ? 1.02 : 1 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className={`glass rounded-2xl ring-1 ${a.ring} ${isDragging ? 'shadow-2xl' : ''}`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        {/* Drag handle */}
        <div
          {...dragHandleProps}
          className="flex shrink-0 cursor-grab flex-col gap-1 rounded-xl px-2 py-2 text-slate-600 hover:text-slate-400 active:cursor-grabbing"
          aria-label="Drag to reorder"
        >
          <div className="flex gap-0.5">
            <div className="h-1 w-1 rounded-full bg-current" />
            <div className="h-1 w-1 rounded-full bg-current" />
          </div>
          <div className="flex gap-0.5">
            <div className="h-1 w-1 rounded-full bg-current" />
            <div className="h-1 w-1 rounded-full bg-current" />
          </div>
          <div className="flex gap-0.5">
            <div className="h-1 w-1 rounded-full bg-current" />
            <div className="h-1 w-1 rounded-full bg-current" />
          </div>
        </div>

        {/* City number badge */}
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ${a.ring} ${a.glow} ${a.text}`}
        >
          {index + 1}
        </div>

        {/* City info */}
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold leading-tight">{city.city}</div>
          <div className="text-[11px] text-slate-400">{city.country}</div>
        </div>

        {/* Date badge / edit */}
        <div className="flex shrink-0 items-center gap-2">
          {editingDates ? (
            <div className="flex items-center gap-2">
              <input
                type="date"
                className="tl-input py-1.5 text-xs w-36"
                value={draftStart}
                max={draftEnd}
                onChange={(e) => setDraftStart(e.target.value)}
              />
              <span className="text-slate-500 text-xs">→</span>
              <input
                type="date"
                className="tl-input py-1.5 text-xs w-36"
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
                onClick={() => setEditingDates(false)}
                className="tl-btn px-2.5 py-1.5 text-xs"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftStart(city.startDate)
                setDraftEnd(city.endDate)
                setEditingDates(true)
              }}
              className={`rounded-full border px-3 py-1 text-[11px] transition-colors hover:bg-white/[0.08] ${a.badge}`}
            >
              {formatDateFull(city.startDate)} → {formatDateFull(city.endDate)}
            </button>
          )}

          {/* Day count */}
          <div className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-400">
            {days.length}d
          </div>

          {/* Delete city */}
          <button
            type="button"
            onClick={() => onDeleteCity(city.id)}
            className="rounded-xl p-1.5 text-slate-500 hover:bg-rose-400/10 hover:text-rose-300 transition-colors"
            aria-label={`Remove ${city.city}`}
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 4h10M6 4V2h4v2M5 4l1 9h4l1-9" />
            </svg>
          </button>

          {/* Expand toggle */}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="rounded-xl p-1.5 text-slate-500 hover:text-slate-300 transition-colors"
            aria-label={expanded ? 'Collapse' : 'Expand'}
          >
            <motion.svg
              className="h-4 w-4"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              animate={{ rotate: expanded ? 0 : -90 }}
              transition={{ duration: 0.2 }}
            >
              <path d="M4 6l4 4 4-4" />
            </motion.svg>
          </button>
        </div>
      </div>

      {/* Day-by-day timeline */}
      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-white/[0.06] px-4 pb-4 pt-4 grid gap-5">
              {days.map((day) => (
                <DayTimeline
                  key={day.dayIndex}
                  cityId={city.id}
                  dayIndex={day.dayIndex}
                  date={formatDateFull(day.date)}
                  dayLabel={day.label}
                  activities={day.activities}
                  onUpdateActivity={onUpdateActivity}
                  onDeleteActivity={onDeleteActivity}
                  onAddActivity={onAddActivity}
                />
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  )
}
