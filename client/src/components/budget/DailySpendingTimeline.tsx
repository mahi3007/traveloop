import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { BudgetAnalysis } from '../../lib/budgetEngine'
import { formatINR } from '../../lib/budgetEngine'

type Props = {
  analysis: BudgetAnalysis
}

type TooltipEntry = {
  payload: { label: string; total: number; city: string; activities: { title: string; cost: number }[] }
  color: string
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: TooltipEntry[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  const entry = payload[0]?.payload
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/95 px-3 py-2.5 shadow-xl backdrop-blur-xl">
      <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
        {label} · {entry?.city}
      </div>
      <div className="text-xs text-slate-200">{formatINR(entry?.total ?? 0)}</div>
      {entry?.activities?.map((a, i) => (
        <div key={i} className="mt-1 text-[10px] text-slate-500">
          {a.title} — {a.cost > 0 ? formatINR(a.cost) : 'free'}
        </div>
      ))}
    </div>
  )
}

export default function DailySpendingTimeline({ analysis }: Props) {
  const { dailySpend, avgDailyCost, peakDay } = analysis

  const chartData = dailySpend.map((d) => ({
    ...d,
    avg: avgDailyCost,
  }))

  const maxVal = Math.max(...dailySpend.map((d) => d.total), avgDailyCost * 1.5, 10)

  return (
    <div className="glass rounded-3xl p-5 ring-1 ring-white/[0.08]">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs text-slate-500">Daily spending</div>
          <div className="mt-0.5 text-base font-semibold">Cost timeline</div>
        </div>
        <div className="flex items-center gap-3">
          {peakDay ? (
            <div className="text-right">
              <div className="text-[10px] text-slate-500">Peak day</div>
              <div className="text-xs font-semibold text-amber-300">
                {peakDay.label} — {formatINR(peakDay.total)}
              </div>
            </div>
          ) : null}
          <div className="text-right">
            <div className="text-[10px] text-slate-500">Daily avg</div>
            <div className="text-xs font-semibold">{formatINR(avgDailyCost)}</div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="mt-5 h-44">
        {dailySpend.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-600">
            No daily data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barSize={18} margin={{ top: 4, right: 0, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="dayLabel"
                tick={{ fill: 'rgba(148,163,184,0.7)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'rgba(148,163,184,0.6)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
                domain={[0, maxVal]}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <ReferenceLine
                y={avgDailyCost}
                stroke="rgba(167,139,250,0.5)"
                strokeDasharray="4 3"
                strokeWidth={1}
              />
              <Bar dataKey="total" radius={[6, 6, 0, 0]} isAnimationActive animationDuration={700}>
                {chartData.map((entry, i) => {
                  const isPeak = peakDay && entry.date === peakDay.date
                  return (
                    <Cell
                      key={i}
                      fill={
                        isPeak
                          ? 'rgba(251,191,36,0.8)'
                          : entry.total > avgDailyCost
                            ? 'rgba(217,70,239,0.65)'
                            : 'rgba(56,189,248,0.65)'
                      }
                    />
                  )
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-4 text-[10px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-4 rounded-full bg-cyan-400/65" />
          Below avg
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-4 rounded-full bg-fuchsia-400/65" />
          Above avg
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-4 rounded-full bg-amber-400/80" />
          Peak day
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-px w-4 border-t border-dashed border-violet-400/50" />
          Daily avg
        </div>
      </div>
    </div>
  )
}
