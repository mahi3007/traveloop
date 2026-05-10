import { motion } from 'framer-motion'
import type { BudgetAnalysis } from '../../lib/budgetEngine'
import { formatINR, healthColor } from '../../lib/budgetEngine'

type Props = {
  analysis: BudgetAnalysis
}

export default function BudgetStressIndicator({ analysis }: Props) {
  const { stressScore, health } = analysis
  const hColor = healthColor(health)

  // Gauge parameters
  const radius = 54
  const circumference = 2 * Math.PI * radius
  // Only use 3/4 of the circle (270 degrees) for the gauge arc
  const arcLength = circumference * 0.75
  const dashOffset = arcLength * (1 - stressScore / 100)

  const stressLabel =
    stressScore < 25 ? 'Relaxed' :
    stressScore < 50 ? 'Moderate' :
    stressScore < 75 ? 'Elevated' : 'High stress'

  return (
    <div className="glass rounded-3xl p-5 ring-1 ring-white/[0.08]">
      <div className="text-xs text-slate-500">Budget stress indicator</div>
      <div className="mt-0.5 text-base font-semibold">Trip financial health</div>

      <div className="mt-5 flex flex-col items-center">
        {/* Circular gauge */}
        <div className="relative h-40 w-40">
          <svg className="h-full w-full -rotate-[135deg]" viewBox="0 0 128 128">
            {/* Track */}
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="10"
              strokeDasharray={`${arcLength} ${circumference}`}
              strokeLinecap="round"
            />
            {/* Fill arc */}
            <motion.circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={hColor}
              strokeWidth="10"
              strokeDasharray={`${arcLength} ${circumference}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              initial={{ strokeDashoffset: arcLength }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          </svg>

          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.div
              key={stressScore}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="text-3xl font-semibold"
              style={{ color: hColor }}
            >
              {stressScore}
            </motion.div>
            <div className="text-[11px] text-slate-500">/100</div>
          </div>
        </div>

        {/* Health label */}
        <motion.div
          key={health}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-full px-4 py-1.5 text-sm font-semibold"
          style={{ background: `${hColor}18`, color: hColor, border: `1px solid ${hColor}40` }}
        >
          {stressLabel}
        </motion.div>

        {/* Health breakdown bars */}
        <div className="mt-5 w-full space-y-2">
          {[
            { label: 'Budget utilization', value: analysis.overallPct, color: hColor },
            {
              label: 'Over-budget cities',
              value: Math.round((analysis.overBudgetCities.length / Math.max(1, analysis.cityBreakdowns.length)) * 100),
              color: '#f87171',
            },
          ].map((row) => (
            <div key={row.label} className="grid gap-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">{row.label}</span>
                <span className="text-slate-300">{row.value}%</span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, row.value)}%` }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ background: row.color }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Status badges */}
        <div className="mt-4 w-full grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3 text-center">
            <div className="text-xs text-slate-500">Spent</div>
            <div className="mt-1 text-sm font-semibold">{formatINR(analysis.totalSpent)}</div>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3 text-center">
            <div className="text-xs text-slate-500">Remaining</div>
            <div
              className="mt-1 text-sm font-semibold"
              style={{ color: analysis.totalRemaining === 0 ? '#f87171' : undefined }}
            >
              {formatINR(analysis.totalRemaining)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
