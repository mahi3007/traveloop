import { AnimatePresence, motion } from 'framer-motion'
import type { BudgetAnalysis } from '../../lib/budgetEngine'
import { formatUSD, healthColor } from '../../lib/budgetEngine'
import AnimatedNumber from './AnimatedNumber'

type Props = {
  analysis: BudgetAnalysis
  itineraryName: string
}

function StatPill({
  label,
  value,
  isCurrency = false,
  sub,
  accent = 'slate',
  delay = 0,
}: {
  label: string
  value: number
  isCurrency?: boolean
  sub?: string
  accent?: 'cyan' | 'violet' | 'fuchsia' | 'emerald' | 'rose' | 'slate'
  delay?: number
}) {
  const accentMap = {
    cyan:    { ring: 'ring-cyan-400/20',    glow: 'bg-cyan-400/12',    text: 'text-cyan-200' },
    violet:  { ring: 'ring-violet-400/20',  glow: 'bg-violet-400/12',  text: 'text-violet-200' },
    fuchsia: { ring: 'ring-fuchsia-400/20', glow: 'bg-fuchsia-400/12', text: 'text-fuchsia-200' },
    emerald: { ring: 'ring-emerald-400/20', glow: 'bg-emerald-400/12', text: 'text-emerald-200' },
    rose:    { ring: 'ring-rose-400/20',    glow: 'bg-rose-400/12',    text: 'text-rose-200' },
    slate:   { ring: 'ring-slate-400/15',   glow: 'bg-slate-400/08',   text: 'text-slate-200' },
  }
  const a = accentMap[accent]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      whileHover={{ y: -3, scale: 1.02 }}
      className={`relative overflow-hidden glass rounded-2xl p-4 ring-1 ${a.ring}`}
    >
      <div className={`absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl ${a.glow}`} />
      <div className="relative">
        <div className="text-xs text-slate-500">{label}</div>
        <motion.div
          key={label}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className={`mt-1.5 text-2xl font-semibold ${a.text}`}
        >
          <AnimatedNumber value={value} isCurrency={isCurrency} />
        </motion.div>
        {sub ? <div className="mt-1 text-[11px] text-slate-500">{sub}</div> : null}
      </div>
    </motion.div>
  )
}

export default function BudgetOverviewCard({ analysis, itineraryName }: Props) {
  const {
    totalBudget,
    totalSpent,
    totalRemaining,
    overallPct,
    health,
    avgDailyCost,
    peakDay,
    overBudgetCities,
    cityBreakdowns,
  } = analysis

  const hColor = healthColor(health)
  const fillPct = Math.min(100, overallPct)

  return (
    <div className="glass rounded-3xl p-6 ring-1 ring-white/[0.08]">
      {/* Top header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-glass bg-white/[0.06] px-3 py-1 text-xs text-slate-200/90">
            <motion.span
              className="h-2 w-2 rounded-full"
              style={{ background: hColor }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            budget analytics
          </div>
          <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">{itineraryName}</h2>
          <p className="mt-1 text-sm text-slate-400">
            {cityBreakdowns.length} {cityBreakdowns.length === 1 ? 'city' : 'cities'} ·{' '}
            {cityBreakdowns.reduce((s, c) => s + c.activityCount, 0)} activities
          </p>
        </div>

        {/* Alert banner */}
        <AnimatePresence>
          {overBudgetCities.length > 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-3"
            >
              <div className="text-xs font-semibold text-rose-300">
                ⚠ {overBudgetCities.length} city{overBudgetCities.length > 1 ? 'ies' : ''} over budget
              </div>
              <div className="mt-0.5 text-[11px] text-rose-400/80">
                {overBudgetCities.map((c) => c.city).join(', ')}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Overall budget bar */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-slate-400">Overall budget utilization</span>
          <span style={{ color: hColor }} className="font-semibold">
            {overallPct}%
          </span>
        </div>
        <div className="relative h-3 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${fillPct}%` }}
            transition={{ duration: 1.0, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${hColor}aa, ${hColor})` }}
          />
          {/* Glow effect */}
          <motion.div
            animate={{ x: ['0%', '100%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-y-0 w-8 -translate-x-4"
            style={{
              background: `linear-gradient(90deg, transparent, ${hColor}60, transparent)`,
            }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
          <span>{formatUSD(totalSpent)} spent</span>
          <span>{formatUSD(totalBudget)} total</span>
        </div>
      </div>

      {/* Stat pills grid */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatPill
          label="Total budget"
          value={totalBudget}
          isCurrency
          sub="overall cap"
          accent="cyan"
          delay={0.05}
        />
        <StatPill
          label="Total spent"
          value={totalSpent}
          isCurrency
          sub={`${overallPct}% of budget`}
          accent={health === 'over' ? 'rose' : health === 'critical' ? 'fuchsia' : 'violet'}
          delay={0.1}
        />
        <StatPill
          label="Remaining"
          value={totalRemaining}
          isCurrency
          sub={totalRemaining === 0 ? 'Exceeded!' : 'available'}
          accent={totalRemaining === 0 ? 'rose' : 'emerald'}
          delay={0.15}
        />
        <StatPill
          label="Daily avg cost"
          value={avgDailyCost}
          isCurrency
          sub={peakDay ? `peak: ${peakDay.label}` : 'per day'}
          accent="slate"
          delay={0.2}
        />
      </div>
    </div>
  )
}
