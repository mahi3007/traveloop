import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState } from 'react'
import type { CityMock } from '../../lib/itineraryMock'
import { mockCityLibrary } from '../../lib/itineraryMock'

type Props = {
  open: boolean
  onClose: () => void
  onAdd: (city: Omit<CityMock, 'activities'>) => void
}

const ACCENTS: CityMock['accent'][] = ['cyan', 'violet', 'fuchsia']
const ACCENT_LABELS: Record<CityMock['accent'], string> = {
  cyan: 'Cyan',
  violet: 'Violet',
  fuchsia: 'Fuchsia',
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function plusDays(base: string, n: number) {
  const d = new Date(`${base}T00:00:00`)
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

export default function AddCityModal({ open, onClose, onAdd }: Props) {
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('')
  const [startDate, setStartDate] = useState(today())
  const [endDate, setEndDate] = useState(plusDays(today(), 3))
  const [accent, setAccent] = useState<CityMock['accent']>('cyan')
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-suggest from library as user types
  const suggestions = city.trim()
    ? mockCityLibrary.filter(
        (c) =>
          c.city.toLowerCase().startsWith(city.toLowerCase().trim()) &&
          c.city.toLowerCase() !== city.toLowerCase().trim(),
      )
    : []

  function applySuggestion(s: (typeof mockCityLibrary)[number]) {
    setCity(s.city)
    setCountry(s.country)
    setAccent(s.accent)
    inputRef.current?.focus()
  }

  function reset() {
    setCity('')
    setCountry('')
    setStartDate(today())
    setEndDate(plusDays(today(), 3))
    setAccent('cyan')
  }

  function handleClose() {
    reset()
    onClose()
  }

  function handleAdd() {
    const trimmedCity = city.trim()
    const trimmedCountry = country.trim()
    if (!trimmedCity || !trimmedCountry || !startDate || !endDate) return
    if (startDate > endDate) return
    onAdd({
      id: `c_${crypto.randomUUID()}`,
      city: trimmedCity,
      country: trimmedCountry,
      startDate,
      endDate,
      accent,
    })
    reset()
    onClose()
  }

  const valid =
    city.trim() !== '' &&
    country.trim() !== '' &&
    startDate !== '' &&
    endDate !== '' &&
    startDate <= endDate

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
            {/* Glow */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-fuchsia-400/10 blur-3xl" />

            <div className="relative grid gap-5">
              <div>
                <div className="text-lg font-semibold">Add City</div>
                <div className="mt-0.5 text-xs text-slate-400">
                  Type a city name or pick from suggestions.
                </div>
              </div>

              {/* City input + suggestions */}
              <div className="relative">
                <label className="grid gap-2 text-sm">
                  <span className="text-slate-300">City name</span>
                  <input
                    ref={inputRef}
                    className="tl-input"
                    placeholder="e.g. Tokyo"
                    value={city}
                    onChange={(e) => {
                      const val = e.target.value
                      setCity(val)
                      // Auto-fill country + accent when user types a known city
                      const match = mockCityLibrary.find(
                        (c) => c.city.toLowerCase() === val.toLowerCase().trim(),
                      )
                      if (match) {
                        setCountry(match.country)
                        setAccent(match.accent)
                      }
                    }}
                    autoFocus
                  />
                </label>
                {suggestions.length > 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute left-0 right-0 top-full z-10 mt-1 overflow-hidden rounded-2xl border border-white/[0.10] bg-slate-900/95 backdrop-blur-xl shadow-xl"
                  >
                    {suggestions.slice(0, 4).map((s) => (
                      <button
                        key={s.city}
                        type="button"
                        onClick={() => applySuggestion(s)}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-white/[0.06] transition-colors"
                      >
                        <span className="font-medium">{s.city}</span>
                        <span className="text-xs text-slate-400">{s.country}</span>
                      </button>
                    ))}
                  </motion.div>
                ) : null}
              </div>

              {/* Country */}
              <label className="grid gap-2 text-sm">
                <span className="text-slate-300">Country</span>
                <input
                  className="tl-input"
                  placeholder="e.g. Japan"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
              </label>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-2 text-sm">
                  <span className="text-slate-300">Start date</span>
                  <input
                    type="date"
                    className="tl-input"
                    value={startDate}
                    max={endDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </label>
                <label className="grid gap-2 text-sm">
                  <span className="text-slate-300">End date</span>
                  <input
                    type="date"
                    className="tl-input"
                    value={endDate}
                    min={startDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </label>
              </div>

              {/* Accent picker */}
              <div className="grid gap-2">
                <div className="text-sm text-slate-300">Accent colour</div>
                <div className="flex gap-3">
                  {ACCENTS.map((ac) => (
                    <button
                      key={ac}
                      type="button"
                      onClick={() => setAccent(ac)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                        accent === ac
                          ? ac === 'cyan'
                            ? 'border-cyan-400/50 bg-cyan-400/20 text-cyan-200'
                            : ac === 'violet'
                              ? 'border-violet-400/50 bg-violet-400/20 text-violet-200'
                              : 'border-fuchsia-400/50 bg-fuchsia-400/20 text-fuchsia-200'
                          : 'border-white/[0.08] bg-white/[0.04] text-slate-400 hover:bg-white/[0.08]'
                      }`}
                    >
                      {ACCENT_LABELS[ac]}
                    </button>
                  ))}
                </div>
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
                  Add city
                </button>
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  )
}
