import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import type { ActivityMock } from '../../lib/itineraryMock'
import { tagBadge } from './itineraryStyles'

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

const TAG_ICONS: Record<ActivityMock['tag'], string> = {
  Food: '🍜',
  Culture: '🏛️',
  Nature: '🌿',
  Transit: '🚄',
  Night: '🌙',
}

const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
}

const itemVariants = {
  hidden: { opacity: 0, x: -8 },
  show: { opacity: 1, x: 0, transition: { duration: 0.22 } },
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
    <div>
      {/* Day header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {/* Day number bubble */}
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.06] ring-1 ring-white/[0.10] text-[10px] font-bold text-slate-400">
            {dayIndex + 1}
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-200">{dayLabel}</div>
            <div className="text-[10px] text-slate-500">{date}</div>
          </div>
        </div>

        <motion.button
          type="button"
          onClick={() => onAddActivity(cityId, dayIndex)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-400 transition-colors hover:border-white/[0.14] hover:bg-white/[0.08] hover:text-slate-200"
        >
          <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M6 1v10M1 6h10" />
          </svg>
          Add
        </motion.button>
      </div>

      {/* Timeline body */}
      <div className="relative pl-3">
        {/* Vertical connector line */}
        {sorted.length > 0 ? (
          <div className="absolute left-[5px] top-2 bottom-2 w-px bg-white/[0.08]" />
        ) : null}

        <AnimatePresence>
          {sorted.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3 rounded-2xl border border-dashed border-white/[0.07] px-4 py-3"
            >
              <motion.div
                animate={{ opacity: [0.3, 0.8, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="h-6 w-6 shrink-0 rounded-full border border-white/[0.10] bg-white/[0.03] text-center text-sm leading-6"
              >
                +
              </motion.div>
              <span className="text-[11px] text-slate-600">
                No activities yet — click <span className="text-slate-400">Add</span>
              </span>
            </motion.div>
          ) : (
            <motion.div
              variants={listVariants}
              initial="hidden"
              animate="show"
              className="grid gap-2"
            >
              {sorted.map((act, actIdx) => {
                const badgeCls = tagBadge(act.tag)
                const isLast = actIdx === sorted.length - 1
                return (
                  <motion.div
                    key={act.id}
                    variants={itemVariants}
                    className="relative"
                  >
                    {/* Timeline dot */}
                    <div
                      className={`absolute -left-3 top-3.5 h-2 w-2 rounded-full ring-1 ring-slate-950 ${
                        act.tag === 'Food'
                          ? 'bg-amber-400'
                          : act.tag === 'Culture'
                            ? 'bg-sky-400'
                            : act.tag === 'Nature'
                              ? 'bg-emerald-400'
                              : act.tag === 'Transit'
                                ? 'bg-slate-400'
                                : 'bg-fuchsia-400'
                      } ${isLast ? '' : ''}`}
                    />
                    <ActivityCardInline
                      activity={act}
                      badgeCls={badgeCls}
                      onUpdate={(updated) => onUpdateActivity(cityId, updated)}
                      onDelete={(id) => onDeleteActivity(cityId, id)}
                    />
                  </motion.div>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}


// ── Inline activity card with edit ───────────────────────────────────────────
const TAG_OPTIONS: ActivityMock['tag'][] = ['Food', 'Culture', 'Nature', 'Transit', 'Night']

function ActivityCardInline({
  activity,
  badgeCls,
  onUpdate,
  onDelete,
}: {
  activity: ActivityMock
  badgeCls: string
  onUpdate: (updated: ActivityMock) => void
  onDelete: (id: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<ActivityMock>(activity)

  function startEdit() {
    setDraft(activity)
    setEditing(true)
  }
  function save() {
    if (!draft.title.trim()) return
    onUpdate({ ...draft, title: draft.title.trim(), notes: draft.notes?.trim() })
    setEditing(false)
  }
  function cancel() {
    setDraft(activity)
    setEditing(false)
  }

  return (
    <motion.div
      layout
      whileHover={{ x: 2 }}
      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
      className="group relative rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3 hover:border-white/[0.12] hover:bg-white/[0.07] transition-colors"
    >
      <AnimatePresence mode="wait">
        {editing ? (
          <motion.div
            key="edit"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="grid gap-2.5"
          >
            <input
              className="tl-input py-2 text-sm"
              value={draft.title}
              onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
              placeholder="Activity title…"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') save()
                if (e.key === 'Escape') cancel()
              }}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                className="tl-input py-2 text-xs"
                type="time"
                value={draft.time}
                onChange={(e) => setDraft((p) => ({ ...p, time: e.target.value }))}
              />
              <select
                className="tl-input py-2 text-xs"
                value={draft.tag}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, tag: e.target.value as ActivityMock['tag'] }))
                }
              >
                {TAG_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">$</span>
                <input
                  className="tl-input py-2 pl-6 text-xs"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Cost"
                  value={draft.cost ?? ''}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value)
                    setDraft((p) => ({ ...p, cost: isNaN(v) ? undefined : Math.max(0, v) }))
                  }}
                />
              </div>
              <input
                className="tl-input py-2 text-xs"
                value={draft.notes ?? ''}
                onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Notes (optional)…"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={cancel} className="tl-btn px-3 py-1.5 text-xs">
                Cancel
              </button>
              <button
                type="button"
                onClick={save}
                disabled={!draft.title.trim()}
                className="tl-btn tl-btn-primary px-3 py-1.5 text-xs disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
          >
            <div className="flex items-start gap-2.5">
              {/* Tag icon + time */}
              <div className="flex shrink-0 flex-col items-center gap-0.5 pt-0.5">
                <span className="text-base leading-none">{TAG_ICONS[activity.tag]}</span>
                <div className="mt-1 font-mono text-[10px] text-slate-600">{activity.time}</div>
              </div>

              {/* Title + notes */}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium leading-tight">{activity.title}</div>
                {activity.notes ? (
                  <div className="mt-0.5 truncate text-[11px] text-slate-500">{activity.notes}</div>
                ) : null}
              </div>

              {/* Badge + cost + actions */}
              <div className="flex shrink-0 items-center gap-1.5">
                {activity.cost != null && activity.cost > 0 ? (
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    ${activity.cost}
                  </span>
                ) : null}
                <span className={`rounded-full border px-2 py-0.5 text-[10px] ${badgeCls}`}>
                  {activity.tag}
                </span>
                {/* Always-visible on mobile, hover-only on desktop */}
                <div className="flex gap-0.5 sm:opacity-0 sm:group-hover:opacity-100 sm:transition-opacity">
                  <motion.button
                    type="button"
                    onClick={startEdit}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-white/10 hover:text-slate-200 transition-colors"
                    aria-label="Edit activity"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M11 2l3 3-8 8H3V10l8-8z" />
                    </svg>
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => onDelete(activity.id)}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-400/10 hover:text-rose-300 transition-colors"
                    aria-label="Delete activity"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3 4h10M6 4V2h4v2M5 4l1 9h4l1-9" />
                    </svg>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
