import { AnimatePresence, motion } from 'framer-motion'
import type { ActivityMock } from '../../lib/itineraryMock'
import ActivityCard from './ActivityCard'

type Props = {
  cityId: string
  dayIndex: number
  date: string
  dayLabel: string
  activities: ActivityMock[]
  onUpdateActivity: (cityId: string, updated: ActivityMock) => void
  onDeleteActivity: (cityId: string, activityId: string) => void
  onAddActivity: (cityId: string, dayIndex: number) => void
}

export default function DayTimeline({
  cityId,
  dayIndex,
  date,
  dayLabel,
  activities,
  onUpdateActivity,
  onDeleteActivity,
  onAddActivity,
}: Props) {
  const sorted = [...activities].sort((a, b) => a.time.localeCompare(b.time))

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold text-slate-300">{dayLabel}</div>
          <div className="text-[11px] text-slate-500">{date}</div>
        </div>
        <button
          type="button"
          onClick={() => onAddActivity(cityId, dayIndex)}
          className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-slate-200"
        >
          <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M6 1v10M1 6h10" />
          </svg>
          Add
        </button>
      </div>

      <AnimatePresence>
        {sorted.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-dashed border-white/[0.08] px-4 py-3 text-center text-[11px] text-slate-600"
          >
            No activities yet — click Add
          </motion.div>
        ) : (
          sorted.map((act) => (
            <ActivityCard
              key={act.id}
              activity={act}
              onUpdate={(updated) => onUpdateActivity(cityId, updated)}
              onDelete={(id) => onDeleteActivity(cityId, id)}
            />
          ))
        )}
      </AnimatePresence>
    </div>
  )
}
