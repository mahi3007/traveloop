import { AnimatePresence, motion } from 'framer-motion'
import { accentClasses } from './itineraryStyles'

type CityChip = {
  id: string
  label: string
  sublabel: string
  accent: 'cyan' | 'violet' | 'fuchsia'
  startDate?: string
  endDate?: string
}

type Props = {
  cities: CityChip[]
}

function durationLabel(start?: string, end?: string): string {
  if (!start || !end) return ''
  const s = new Date(`${start}T00:00:00`)
  const e = new Date(`${end}T00:00:00`)
  const days = Math.max(1, Math.round((e.getTime() - s.getTime()) / 86_400_000))
  return `${days}d`
}

function shortDate(iso?: string): string {
  if (!iso) return ''
  const d = new Date(`${iso}T00:00:00`)
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(d)
}

export default function ItineraryRouteFlow({ cities }: Props) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-glass bg-white/[0.04] p-5">
      {/* Animated gradient sweep */}
      <motion.div
        className="absolute inset-0 opacity-60"
        animate={{ backgroundPositionX: ['0%', '100%'] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(56,189,248,0.14), rgba(217,70,239,0.12), rgba(167,139,250,0.12), rgba(56,189,248,0.14))',
          backgroundSize: '220% 100%',
        }}
      />

      <div className="relative">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Route flow</div>
            <div className="mt-0.5 text-base font-semibold">
              {cities.length === 0
                ? 'Add cities to see your route'
                : cities.length === 1
                  ? `${cities[0].label} · single destination`
                  : `${cities[0].label} → ${cities[cities.length - 1].label}`}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] text-slate-500 sm:block">drag cities to reorder</span>
            <div className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-400">
              {cities.length} {cities.length === 1 ? 'stop' : 'stops'}
            </div>
          </div>
        </div>

        {/* City chips strip */}
        <div className="mt-5 overflow-x-auto pb-1">
          <div className="relative flex min-w-max items-center gap-0 pr-2">

            {/* Background track line */}
            <div className="absolute left-4 right-4 top-1/2 h-px -translate-y-1/2 bg-white/[0.06]" />

            {/* Animated fill line */}
            {cities.length > 1 ? (
              <motion.div
                key={`fill-${cities.length}`}
                className="absolute left-4 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-cyan-400/60 via-fuchsia-400/50 to-violet-400/50"
                initial={{ width: 0 }}
                animate={{ width: 'calc(100% - 2rem)' }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
            ) : null}

            <AnimatePresence>
              {cities.map((c, idx) => {
                const a = accentClasses(c.accent)
                const dur = durationLabel(c.startDate, c.endDate)
                const dateStr = shortDate(c.startDate)
                const isLast = idx === cities.length - 1

                return (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, scale: 0.85, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.85, y: -4 }}
                    transition={{ duration: 0.3, delay: idx * 0.05, ease: 'easeOut' }}
                    className="relative flex items-center"
                  >
                    {/* City node dot */}
                    <div className="relative z-10 mr-2">
                      <div
                        className={`h-2.5 w-2.5 rounded-full ring-2 ring-slate-950 ${
                          c.accent === 'cyan'
                            ? 'bg-cyan-400'
                            : c.accent === 'violet'
                              ? 'bg-violet-400'
                              : 'bg-fuchsia-400'
                        }`}
                      />
                      {/* Pulse ring */}
                      <motion.div
                        className={`absolute inset-0 rounded-full ${
                          c.accent === 'cyan'
                            ? 'bg-cyan-400/40'
                            : c.accent === 'violet'
                              ? 'bg-violet-400/40'
                              : 'bg-fuchsia-400/40'
                        }`}
                        animate={{ scale: [1, 2, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{
                          duration: 2.5,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: idx * 0.4,
                        }}
                      />
                    </div>

                    {/* City chip */}
                    <motion.div
                      whileHover={{ y: -2, scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                      className={`glass rounded-2xl px-3 py-2.5 ring-1 ${a.ring} mr-3`}
                    >
                      <div className="flex items-center gap-1.5">
                        <div className="text-sm font-semibold">{c.label}</div>
                        {dur ? (
                          <div
                            className={`rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${a.badge}`}
                          >
                            {dur}
                          </div>
                        ) : null}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-400">{c.sublabel}</span>
                        {dateStr ? (
                          <span className="text-[10px] text-slate-600">· {dateStr}</span>
                        ) : null}
                      </div>
                    </motion.div>

                    {/* Arrow connector */}
                    {!isLast ? (
                      <div className="relative z-10 mr-2 flex items-center">
                        <svg
                          className="h-3 w-4 text-slate-600"
                          viewBox="0 0 16 12"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        >
                          <path d="M1 6h12M9 1l6 5-6 5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    ) : null}
                  </motion.div>
                )
              })}
            </AnimatePresence>

            {/* Empty state placeholder */}
            {cities.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3 py-2"
              >
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-white/10" />
                    <div className="h-10 w-28 rounded-2xl border border-white/[0.06] bg-white/[0.03]" />
                    {i < 2 ? (
                      <div className="mr-1 h-3 w-4 text-white/10">
                        <svg viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M1 6h12M9 1l6 5-6 5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    ) : null}
                  </div>
                ))}
              </motion.div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
