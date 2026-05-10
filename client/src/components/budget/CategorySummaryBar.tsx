import { motion } from 'framer-motion'
import type { BudgetAnalysis } from '../../lib/budgetEngine'
import { formatUSD, healthColor, healthLabel } from '../../lib/budgetEngine'
import { accentClasses } from '../itinerary/itineraryStyles'

type Props = {
  analysis: BudgetAnalysis
}

function CityProgressBar({ city, delay = 0 }: { city: BudgetAnalysis['cityBreakdowns'][0]; delay?: number }) {
  const a = accentClasses(city.accent)
  const hColor = healthColor(city.health)
  const fillPct = Math.min(100, city.utilizationPct)
  const isOver = city.utilizationPct >= 100

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.28, delay }}
      className={`glass rounded-2xl p-4 ring-1 ${a.ring}`}
    >
      {/* City name row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${a.text}`}
            style={{
              background:
                city.accent === 'cyan'
                  ? 'rgba(56,189,248,0.12)'
                  : city.accent === 'violet'
                    ? 'rgba(167,139,250,0.12)'
                    : 'rgba(217,70,239,0.12)',
            }}
          >
            {city.city[0]}
          </div>
          <div>
            <div className="text-sm font-semibold">{city.city}</div>
            <div className="text-[10px] text-slate-500">{city.country}</div>
          </div>
        </div>

        <div className="text-right">
          <div
            className="rounded-full px-2 py-0.5 text-[10px] font-medium"
            style={{ background: `${hColor}18`, color: hColor }}
          >
            {healthLabel(city.health)}
          </div>
          <div className="mt-0.5 text-[10px] text-slate-500">{city.utilizationPct}% used</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${fillPct}%` }}
            transition={{ duration: 0.8, delay: delay + 0.1, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: hColor }}
          />
        </div>
        {isOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="mt-1.5 text-[10px] font-medium text-rose-400"
          >
            ⚠ Over budget by {formatUSD(city.spent - city.budget)}
          </motion.div>
        )}
      </div>

      {/* Stats row */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div>
          <div className="text-xs font-semibold">{formatUSD(city.spent)}</div>
          <div className="text-[10px] text-slate-500">spent</div>
        </div>
        <div>
          <div className="text-xs font-semibold">
            {city.budget > 0 ? formatUSD(Math.max(0, city.budget - city.spent)) : '—'}
          </div>
          <div className="text-[10px] text-slate-500">left</div>
        </div>
        <div>
          <div className="text-xs font-semibold">{formatUSD(city.dailyAvg)}</div>
          <div className="text-[10px] text-slate-500">per day</div>
        </div>
      </div>
    </motion.div>
  )
}

export default function CategorySummaryBar({ analysis }: Props) {
  return (
    <div className="glass rounded-3xl p-5 ring-1 ring-white/[0.08]">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-slate-500">City budgets</div>
          <div className="mt-0.5 text-base font-semibold">Per-city breakdown</div>
        </div>
        {analysis.overBudgetCities.length > 0 ? (
          <motion.div
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="rounded-full border border-rose-400/25 bg-rose-400/10 px-2.5 py-1 text-[11px] text-rose-300"
          >
            {analysis.overBudgetCities.length} over limit
          </motion.div>
        ) : (
          <div className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[11px] text-emerald-300">
            All on track
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {analysis.cityBreakdowns.map((city, i) => (
          <CityProgressBar key={city.cityId} city={city} delay={i * 0.08} />
        ))}
      </div>
    </div>
  )
}
