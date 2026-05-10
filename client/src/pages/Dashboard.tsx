import { useEffect, useMemo, useState } from 'react'
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import GlassCard from '../components/ui/GlassCard'
import PageTransition from '../components/ui/PageTransition'
import { useAuth } from '../hooks/useAuth'
import AppLayout from '../layouts/AppLayout'
import { getDashboardSummary, type DashboardSummary } from '../services/dashboard'

function fallbackSummary(): DashboardSummary {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  return {
    tripsPlanned: 2,
    upcomingTrips: [
      { name: 'Tokyo Loop', startDate: '2026-06-14' },
      { name: 'Reykjavík Aurora', startDate: '2026-09-03' },
    ],
    activitySeries: days.map((day, i) => ({ day, score: 30 + i * 8 })),
  }
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardSummary | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const res = await getDashboardSummary()
        if (alive) setData(res)
      } catch (err: any) {
        if (alive) {
          setError(err?.response?.data?.message ?? 'Using local demo data (API unavailable).')
          setData(fallbackSummary())
        }
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const chartData = useMemo(() => data?.activitySeries ?? [], [data])

  return (
    <AppLayout title="Dashboard">
      <PageTransition className="grid gap-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">
              <span className="gradient-text">Traveloop</span> dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Quick pulse on your planning momentum{user?.name ? `, ${user.name}` : ''}.
            </p>
          </div>
        </div>

        {error ? <div className="text-sm text-amber-200/90">{error}</div> : null}

        <div className="grid gap-6 md:grid-cols-3">
          <GlassCard className="p-6 md:col-span-1">
            <div className="text-sm text-slate-400">Trips planned</div>
            <div className="mt-2 text-4xl font-semibold">{data?.tripsPlanned ?? '—'}</div>
            <div className="mt-3 text-xs text-slate-500">Seeded sample + your created trips.</div>
          </GlassCard>

          <GlassCard className="p-6 md:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-400">Planning activity</div>
                <div className="mt-1 text-lg font-semibold">This week</div>
              </div>
              <div className="text-xs text-slate-500">demo chart</div>
            </div>
            <div className="mt-4 h-44">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ left: 8, right: 12, top: 12, bottom: 0 }}>
                  <XAxis dataKey="day" stroke="rgba(148,163,184,0.5)" tickLine={false} axisLine={false} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(2, 6, 23, 0.85)',
                      border: '1px solid rgba(255,255,255,0.10)',
                      borderRadius: 12,
                    }}
                    labelStyle={{ color: 'rgba(226,232,240,0.9)' }}
                    itemStyle={{ color: 'rgba(226,232,240,0.9)' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="rgba(56, 189, 248, 0.85)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-400">Upcoming trips</div>
              <div className="mt-1 text-lg font-semibold">Next on deck</div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {(data?.upcomingTrips ?? []).map((t) => (
              <div key={t.name} className="glass rounded-2xl p-4">
                <div className="text-sm font-medium">{t.name}</div>
                <div className="mt-1 text-xs text-slate-400">Starts {t.startDate}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      </PageTransition>
    </AppLayout>
  )
}
