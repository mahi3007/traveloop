import { motion } from 'framer-motion'
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import type { BudgetAnalysis } from '../../lib/budgetEngine'
import { formatINR, healthColor, healthLabel } from '../../lib/budgetEngine'

type Props = {
  analysis: BudgetAnalysis
}

type PieTooltipPayload = {
  name: string
  value: number
  color: string
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: { payload: PieTooltipPayload }[]
}) {
  if (!active || !payload?.length) return null
  const { name, value, color } = payload[0].payload
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/95 px-3 py-2 shadow-xl backdrop-blur-xl text-xs">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
        <span className="text-slate-300">{name}</span>
      </div>
      <div className="mt-1 font-semibold">{formatINR(value)}</div>
    </div>
  )
}

export default function SpendingBreakdownChart({ analysis }: Props) {
  const { categoryBreakdowns, totalSpent } = analysis
  const pieData = categoryBreakdowns.map((c) => ({
    name: c.tag,
    value: c.totalCost,
    color: c.color,
  }))

  const hColor = healthColor(analysis.health)

  return (
    <div className="glass rounded-3xl p-5 ring-1 ring-white/[0.08]">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-slate-500">Spending breakdown</div>
          <div className="mt-0.5 text-base font-semibold">By category</div>
        </div>
        <div
          className="rounded-full border px-2.5 py-1 text-[11px] font-medium"
          style={{
            borderColor: `${hColor}40`,
            background: `${hColor}18`,
            color: hColor,
          }}
        >
          {healthLabel(analysis.health)}
        </div>
      </div>

      {/* Pie chart */}
      {totalSpent === 0 ? (
        <div className="flex h-40 items-center justify-center text-sm text-slate-600">
          No spending recorded yet
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative h-40 w-40 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={38}
                  outerRadius={60}
                  paddingAngle={3}
                  dataKey="value"
                  isAnimationActive
                  animationBegin={0}
                  animationDuration={900}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-xs text-slate-500">Total</div>
              <div className="text-sm font-semibold">{formatINR(totalSpent)}</div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-1 flex-wrap gap-2 sm:flex-col sm:gap-2">
            {categoryBreakdowns.map((c) => (
              <motion.div
                key={c.tag}
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25 }}
                className="flex items-center gap-2"
              >
                <div
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: c.color }}
                />
                <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">{c.tag}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium">{formatINR(c.totalCost)}</span>
                    <span className="text-[10px] text-slate-600">{c.percentage}%</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
