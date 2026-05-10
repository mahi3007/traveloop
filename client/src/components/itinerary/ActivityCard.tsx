import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import type { ActivityMock } from '../../lib/itineraryMock'
import { tagBadge } from './itineraryStyles'

type Props = {
  activity: ActivityMock
  onUpdate: (updated: ActivityMock) => void
  onDelete: (id: string) => void
}

const TAG_OPTIONS: ActivityMock['tag'][] = ['Food', 'Culture', 'Nature', 'Transit', 'Night']

export default function ActivityCard({ activity, onUpdate, onDelete }: Props) {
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

  const badgeCls = tagBadge(activity.tag)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
      className="group relative rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3 hover:bg-white/[0.07] transition-colors"
    >
      <AnimatePresence mode="wait">
        {editing ? (
          <motion.div
            key="edit"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="grid gap-3"
          >
            <div className="grid gap-2">
              <label className="grid gap-1 text-xs text-slate-400">
                Title
                <input
                  className="tl-input py-2 text-sm"
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Activity title…"
                  autoFocus
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1 text-xs text-slate-400">
                  Time
                  <input
                    className="tl-input py-2 text-sm"
                    type="time"
                    value={draft.time}
                    onChange={(e) => setDraft((p) => ({ ...p, time: e.target.value }))}
                  />
                </label>

                <label className="grid gap-1 text-xs text-slate-400">
                  Tag
                  <select
                    className="tl-input py-2 text-sm"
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
                </label>
              </div>

              <label className="grid gap-1 text-xs text-slate-400">
                Notes (optional)
                <input
                  className="tl-input py-2 text-sm"
                  value={draft.notes ?? ''}
                  onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Any notes…"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={cancel}
                className="tl-btn px-3 py-1.5 text-xs"
              >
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
            transition={{ duration: 0.15 }}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 text-[11px] font-mono text-slate-500 shrink-0 w-10">
                {activity.time}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium truncate">{activity.title}</div>
                {activity.notes ? (
                  <div className="mt-0.5 text-[11px] text-slate-400 truncate">{activity.notes}</div>
                ) : null}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className={`rounded-full border px-2 py-0.5 text-[10px] ${badgeCls}`}>
                  {activity.tag}
                </span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={startEdit}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-slate-200 hover:bg-white/10 transition-colors"
                    aria-label="Edit activity"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M11 2l3 3-8 8H3V10l8-8z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(activity.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-rose-300 hover:bg-rose-400/10 transition-colors"
                    aria-label="Delete activity"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3 4h10M6 4V2h4v2M5 4l1 9h4l1-9" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
