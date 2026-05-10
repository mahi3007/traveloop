import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import type { ActivityMock } from '../../lib/itineraryMock'
import { mockActivityLibrary } from '../../lib/itineraryMock'
import { tagBadge } from './itineraryStyles'

type Props = {
  open: boolean
  cityName: string
  dayIndex: number
  dayLabel: string
  onClose: () => void
  onAdd: (activity: Omit<ActivityMock, 'id'>) => void
}

const TAG_OPTIONS: ActivityMock['tag'][] = ['Food', 'Culture', 'Nature', 'Transit', 'Night']

export default function AddActivityModal({
  open,
  cityName,
  dayIndex,
  dayLabel,
  onClose,
  onAdd,
}: Props) {
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('09:00')
  const [tag, setTag] = useState<ActivityMock['tag']>('Culture')
  const [notes, setNotes] = useState('')
  const [cost, setCost] = useState('')

  function reset() {
    setTitle('')
    setTime('09:00')
    setTag('Culture')
    setNotes('')
    setCost('')
  }

  function handleClose() {
    reset()
    onClose()
  }

  function handleAdd() {
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return
    const parsedCost = parseFloat(cost)
    onAdd({
      title: trimmedTitle,
      time,
      tag,
      notes: notes.trim() || undefined,
      dayIndex,
      cost: isNaN(parsedCost) ? undefined : Math.max(0, parsedCost),
    })
    reset()
    onClose()
  }

  function applyTemplate(t: (typeof mockActivityLibrary)[number]) {
    setTitle(t.title)
    setTime(t.time)
    setTag(t.tag)
    setNotes(t.notes ?? '')
    setCost(t.cost != null ? String(t.cost) : '')
  }

  const valid = title.trim() !== '' && time !== ''

  return (
    <AnimatePresence>
      {open ? (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-w-md -translate-y-1/2 rounded-3xl border border-white/[0.10] bg-slate-900/90 p-6 backdrop-blur-2xl shadow-2xl"
          >
            {/* Glow blobs */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-violet-400/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative grid gap-5">
              <div>
                <div className="text-lg font-semibold">Add Activity</div>
                <div className="mt-0.5 text-xs text-slate-400">
                  {cityName} · {dayLabel}
                </div>
              </div>

              {/* Quick templates */}
              <div className="grid gap-2">
                <div className="text-xs text-slate-400">Quick templates</div>
                <div className="flex flex-wrap gap-2">
                  {mockActivityLibrary.map((t) => {
                    const badgeCls = tagBadge(t.tag)
                    return (
                      <button
                        key={t.title}
                        type="button"
                        onClick={() => applyTemplate(t)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors hover:opacity-80 ${badgeCls}`}
                      >
                        {t.title}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Title */}
              <label className="grid gap-2 text-sm">
                <span className="text-slate-300">Activity title</span>
                <input
                  className="tl-input"
                  placeholder="e.g. Sunrise viewpoint"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  autoFocus
                />
              </label>

              {/* Time + Tag */}
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-2 text-sm">
                  <span className="text-slate-300">Time</span>
                  <input
                    type="time"
                    className="tl-input"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </label>
                <label className="grid gap-2 text-sm">
                  <span className="text-slate-300">Tag</span>
                  <select
                    className="tl-input"
                    value={tag}
                    onChange={(e) => setTag(e.target.value as ActivityMock['tag'])}
                  >
                    {TAG_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Cost + Notes row */}
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-2 text-sm">
                  <span className="text-slate-300">Cost (USD, optional)</span>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">$</span>
                    <input
                      className="tl-input pl-7"
                      type="number"
                      min="0"
                      step="1"
                      placeholder="0"
                      value={cost}
                      onChange={(e) => setCost(e.target.value)}
                    />
                  </div>
                </label>
                <label className="grid gap-2 text-sm">
                  <span className="text-slate-300">Notes (optional)</span>
                  <input
                    className="tl-input"
                    placeholder="Any helpful notes…"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button type="button" onClick={handleClose} className="tl-btn px-4 py-2.5 text-sm">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={!valid}
                  className="tl-btn tl-btn-primary px-5 py-2.5 text-sm disabled:opacity-50"
                >
                  Add activity
                </button>
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  )
}
