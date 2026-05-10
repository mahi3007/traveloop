import { motion } from 'framer-motion'
import { accentClasses } from './itineraryStyles'

type CityChip = {
  id: string
  label: string
  sublabel: string
  accent: 'cyan' | 'violet' | 'fuchsia'
}

type Props = {
  cities: CityChip[]
}

export default function ItineraryRouteFlow({ cities }: Props) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-glass bg-white/[0.04] p-5">
      <motion.div
        className="absolute inset-0 opacity-60"
        animate={{ backgroundPositionX: ['0%', '100%'] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(56,189,248,0.14), rgba(217,70,239,0.12), rgba(167,139,250,0.12), rgba(56,189,248,0.14))',
          backgroundSize: '220% 100%',
        }}
      />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-slate-400">Route flow</div>
            <div className="mt-1 text-lg font-semibold">Animated city transitions</div>
          </div>
          <div className="text-xs text-slate-500">drag cities to reorder</div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <div className="relative flex min-w-max items-center gap-3 pr-2">
            <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-white/10" />
            <motion.div
              className="absolute left-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-cyan-400/70 via-fuchsia-400/60 to-violet-400/60"
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />

            {cities.map((c, idx) => {
              const a = accentClasses(c.accent)
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.03 }}
                  className="relative"
                >
                  <div className={`glass rounded-2xl px-4 py-3 ring-1 ${a.ring}`}>
                    <div className="text-sm font-semibold">{c.label}</div>
                    <div className="mt-1 text-[11px] text-slate-400">{c.sublabel}</div>
                  </div>

                  <div className="absolute -left-2 -top-2 h-6 w-6 rounded-full bg-slate-950/70 ring-1 ring-white/10" />
                  <div className={`absolute -left-1 -top-1 h-4 w-4 rounded-full blur-xl ${a.glow}`} />

                  {idx < cities.length - 1 ? (
                    <div className="pointer-events-none absolute -right-3 top-1/2 -translate-y-1/2 text-slate-500">
                      →
                    </div>
                  ) : null}
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
