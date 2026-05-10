import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { analyzeItinerary, healthColor } from '../../lib/budgetEngine'
import AnimatedNumber from './AnimatedNumber'
import { useItinerary } from '../../hooks/useItinerary'

export default function BudgetMiniPanel() {
  const { itinerary } = useItinerary()
  const analysis = useMemo(() => analyzeItinerary(itinerary), [itinerary])

  const { totalSpent, totalBudget, overallPct, health } = analysis
  const hColor = healthColor(health)
  const fillPct = Math.min(100, overallPct)

  return (
    <Link to="/budget">
      <motion.div
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={{ scale: 0.98 }}
        className="glass group relative flex cursor-pointer items-center gap-4 overflow-hidden rounded-full py-2 pl-4 pr-5 ring-1 ring-white/[0.08]"
      >
        <div
          className="absolute inset-0 opacity-10 transition-opacity group-hover:opacity-20"
          style={{ background: `linear-gradient(90deg, transparent, ${hColor}, transparent)` }}
        />

        <div className="relative flex shrink-0 items-center justify-center">
          <svg className="h-8 w-8 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="3"
            />
            <motion.circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke={hColor}
              strokeWidth="3"
              strokeDasharray="94.2"
              initial={{ strokeDashoffset: 94.2 }}
              animate={{ strokeDashoffset: 94.2 - (94.2 * fillPct) / 100 }}
              transition={{ duration: 1, ease: 'easeOut' }}
              strokeLinecap="round"
            />
          </svg>
          <div
            className="absolute flex h-full w-full items-center justify-center text-[9px] font-bold"
            style={{ color: hColor }}
          >
            {fillPct}%
          </div>
        </div>

        <div className="relative">
          <div className="text-[10px] uppercase tracking-wider text-slate-500">Live Budget</div>
          <div className="mt-0.5 text-sm font-semibold text-slate-200">
            <AnimatedNumber value={totalSpent} isCurrency />{' '}
            <span className="text-xs font-normal text-slate-400">
              / {totalBudget > 0 ? <AnimatedNumber value={totalBudget} isCurrency /> : '—'}
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  )
}
