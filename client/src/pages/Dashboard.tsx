import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import AnimatedBackground from '../components/auth/AnimatedBackground'
import GlassCard from '../components/ui/GlassCard'
import PageTransition from '../components/ui/PageTransition'
import { useNavigate } from 'react-router-dom'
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

type TripMock = {
  id: string
  name: string
  destination: string
  startDate: string
  endDate: string
  budgetTotal: number
  budgetSpent: number
  highlights: string[]
  accent: 'cyan' | 'fuchsia' | 'violet'
}

type DestinationMock = {
  id: string
  name: string
  country: string
  vibe: string
  bestSeason: string
  accent: 'cyan' | 'fuchsia' | 'violet'
}

const mockTrips: TripMock[] = [
  {
    id: 't1',
    name: 'Tokyo Loop',
    destination: 'Japan',
    startDate: '2026-06-14',
    endDate: '2026-06-23',
    budgetTotal: 2600,
    budgetSpent: 640,
    highlights: ['Shibuya night walk', 'TeamLab', 'Hakone day trip'],
    accent: 'cyan',
  },
  {
    id: 't2',
    name: 'Reykjavík Aurora',
    destination: 'Iceland',
    startDate: '2026-09-03',
    endDate: '2026-09-10',
    budgetTotal: 3100,
    budgetSpent: 980,
    highlights: ['Northern lights chase', 'Blue Lagoon', 'Golden Circle'],
    accent: 'violet',
  },
  {
    id: 't3',
    name: 'Lisbon Sun Circuit',
    destination: 'Portugal',
    startDate: '2026-10-16',
    endDate: '2026-10-22',
    budgetTotal: 1800,
    budgetSpent: 210,
    highlights: ['Tram 28', 'Sintra', 'Rooftop fado'],
    accent: 'fuchsia',
  },
]

const mockDestinations: DestinationMock[] = [
  {
    id: 'd1',
    name: 'Kyoto',
    country: 'Japan',
    vibe: 'Temples • tea • quiet alleys',
    bestSeason: 'Spring',
    accent: 'cyan',
  },
  {
    id: 'd2',
    name: 'Reykjavík',
    country: 'Iceland',
    vibe: 'Aurora • geothermal • minimal',
    bestSeason: 'Winter',
    accent: 'violet',
  },
  {
    id: 'd3',
    name: 'Lisbon',
    country: 'Portugal',
    vibe: 'Tiles • ocean air • sunsets',
    bestSeason: 'Autumn',
    accent: 'fuchsia',
  },
  {
    id: 'd4',
    name: 'Cape Town',
    country: 'South Africa',
    vibe: 'Coast • hikes • skyline',
    bestSeason: 'Summer',
    accent: 'cyan',
  },
  {
    id: 'd5',
    name: 'Seoul',
    country: 'South Korea',
    vibe: 'Neon • cafés • markets',
    bestSeason: 'Spring',
    accent: 'violet',
  },
  {
    id: 'd6',
    name: 'Marrakech',
    country: 'Morocco',
    vibe: 'Souks • spices • riads',
    bestSeason: 'Winter',
    accent: 'fuchsia',
  },
]

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`)
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: '2-digit' }).format(d)
}

function daysUntil(iso: string) {
  const start = new Date(`${iso}T00:00:00`).getTime()
  const now = new Date().getTime()
  const days = Math.ceil((start - now) / (1000 * 60 * 60 * 24))
  return days
}

function accentClasses(accent: TripMock['accent'] | DestinationMock['accent']) {
  switch (accent) {
    case 'cyan':
      return {
        ring: 'ring-cyan-400/20',
        glow: 'bg-cyan-400/15',
        text: 'text-cyan-200',
        badge: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-200',
      }
    case 'violet':
      return {
        ring: 'ring-violet-400/20',
        glow: 'bg-violet-400/15',
        text: 'text-violet-200',
        badge: 'border-violet-400/25 bg-violet-400/10 text-violet-200',
      }
    default:
      return {
        ring: 'ring-fuchsia-400/20',
        glow: 'bg-fuchsia-400/15',
        text: 'text-fuchsia-200',
        badge: 'border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-200',
      }
  }
}

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState<DashboardSummary | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const res = await getDashboardSummary()
        if (alive) setData(res)
      } catch (err: unknown) {
        if (alive) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setError((err as any)?.response?.data?.message ?? 'Using local demo data (API unavailable).')
          setData(fallbackSummary())
        }
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const chartData = useMemo(() => data?.activitySeries ?? [], [data])

  const upcoming = useMemo(() => {
    const real = data?.upcomingTrips ?? []
    if (real.length >= 3) return real.slice(0, 3)
    const filler = mockTrips.filter(m => !real.find(r => r.name === m.name))
    return [...real, ...filler].slice(0, 3)
  }, [data])

  const popular = useMemo(() => {
    const real = data?.popularDestinations ?? []
    if (real.length >= 6) return real.slice(0, 6)
    const filler = mockDestinations.filter(m => !real.find(r => r.name === m.name))
    return [...real, ...filler].slice(0, 6)
  }, [data])

  const budgetTotals = useMemo(() => {
    const total = upcoming.reduce((sum, t) => sum + t.budgetTotal, 0)
    const spent = upcoming.reduce((sum, t) => sum + t.budgetSpent, 0)
    const remaining = Math.max(0, total - spent)
    return { total, spent, remaining }
  }, [upcoming])

  const nextTrip = useMemo(() => {
    const sorted = [...upcoming].sort((a, b) => a.startDate.localeCompare(b.startDate))
    return sorted[0]
  }, [upcoming])

  const momentum = useMemo(() => {
    if (!chartData.length) return 0
    const avg = chartData.reduce((sum, p) => sum + p.score, 0) / chartData.length
    return Math.round(avg)
  }, [chartData])

  const budgetByTrip = useMemo(() => {
    return upcoming.map((t) => ({
      name: t.name.split(' ')[0],
      spent: t.budgetSpent,
      remaining: Math.max(0, t.budgetTotal - t.budgetSpent),
    }))
  }, [upcoming])

  const budgetBreakdown = useMemo(() => {
    // Simple travel budget buckets (mock) scaled by total.
    const total = budgetTotals.total || 1
    const buckets = [
      { name: 'Flights', pct: 0.32, color: 'rgba(56, 189, 248, 0.85)' },
      { name: 'Lodging', pct: 0.28, color: 'rgba(167, 139, 250, 0.70)' },
      { name: 'Food', pct: 0.18, color: 'rgba(217, 70, 239, 0.65)' },
      { name: 'Transit', pct: 0.12, color: 'rgba(34, 211, 238, 0.55)' },
      { name: 'Activities', pct: 0.10, color: 'rgba(99, 102, 241, 0.55)' },
    ]
    return buckets.map((b) => ({ name: b.name, value: Math.round(total * b.pct), color: b.color }))
  }, [budgetTotals.total])

  const stats = useMemo(() => {
    const nextIn = nextTrip ? daysUntil(nextTrip.startDate) : null
    const nextInLabel = nextIn == null ? '—' : nextIn <= 0 ? 'Today' : `${nextIn}d`
    const remainingPct = budgetTotals.total
      ? Math.round((budgetTotals.remaining / budgetTotals.total) * 100)
      : 0

    return [
      {
        label: 'Trips queued',
        value: String(data?.tripsPlanned ?? upcoming.length),
        hint: 'Upcoming + planned',
        accent: 'cyan' as const,
      },
      {
        label: 'Next departure',
        value: nextInLabel,
        hint: nextTrip ? nextTrip.name : 'No trips yet',
        accent: 'violet' as const,
      },
      {
        label: 'Budget remaining',
        value: formatCurrency(budgetTotals.remaining),
        hint: `${clamp(remainingPct, 0, 100)}% left`,
        accent: 'fuchsia' as const,
      },
      {
        label: 'Momentum',
        value: `${momentum}`,
        hint: 'This week',
        accent: 'cyan' as const,
      },
    ]
  }, [budgetTotals, data?.tripsPlanned, momentum, nextTrip, upcoming.length])

  const container = {
    hidden: { opacity: 0, y: 10 },
    show: {
      opacity: 1,
      y: 0,
      transition: { staggerChildren: 0.06, duration: 0.35 },
    },
  }

  const item = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  }

  return (
    <AppLayout title="Dashboard">
      <div className="relative">
        <AnimatedBackground />

        <PageTransition className="relative grid gap-6">
          <motion.section
            variants={container}
            initial="hidden"
            animate="show"
            className="grid gap-6"
          >
            <motion.div variants={item} className="grid gap-6 md:grid-cols-12">
              <div className="md:col-span-8 flex flex-col justify-center">
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                  Premium travel dashboard
                </div>

                <h1 className="mt-6 text-4xl font-medium tracking-tight sm:text-5xl">
                  Welcome back{user?.name ? `, ${user.name}` : ''}.
                  <span className="block mt-1 text-slate-500">
                    Let’s loop your next itinerary.
                  </span>
                </h1>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-400">
                  Track trips, budgets, and momentum — all in one refined, futuristic cockpit built for precision travel planning.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button className="tl-btn tl-btn-primary" type="button" onClick={() => navigate('/itinerary')}>
                    Plan New Trip
                  </button>
                  <div className="text-[13px] text-slate-500">
                    End-to-end sync • real-time analytics
                  </div>
                </div>

                {error ? (
                  <div className="mt-4 text-xs text-rose-400">
                    {error}
                  </div>
                ) : null}
              </div>

              <motion.div variants={item} className="md:col-span-4">
                <GlassCard className="relative overflow-hidden p-6 sm:p-8 flex flex-col h-full justify-between">
                  <div className="absolute top-0 right-0 h-full w-1/2 bg-gradient-to-l from-cyan-400/5 to-transparent pointer-events-none" />

                  <div className="relative">
                    <div className="text-[13px] font-medium uppercase tracking-wider text-slate-500">Next up</div>
                    <div className="mt-2 text-2xl font-semibold tracking-tight text-white">
                      {nextTrip ? nextTrip.name : 'No trip queued'}
                    </div>
                    <div className="mt-2 text-[13px] text-slate-400">
                      {nextTrip ? (
                        <span>
                          {formatDate(nextTrip.startDate)} → {formatDate(nextTrip.endDate)} • {nextTrip.destination}
                        </span>
                      ) : (
                        <span>Use “Plan New Trip” to begin.</span>
                      )}
                    </div>

                    <div className="mt-8 grid grid-cols-2 gap-4">
                      <div className="glass rounded-xl p-4">
                        <div className="text-xs font-medium text-slate-500">Budget left</div>
                        <div className="mt-1.5 text-base font-semibold text-white">
                          {formatCurrency(budgetTotals.remaining)}
                        </div>
                      </div>
                      <div className="glass rounded-xl p-4">
                        <div className="text-xs font-medium text-slate-500">Momentum</div>
                        <div className="mt-1.5 text-base font-semibold text-white">{momentum}/100</div>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            </motion.div>

            <motion.div
              variants={item}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {stats.map((s) => {
                return (
                  <motion.div
                    key={s.label}
                    whileHover={{ y: -2, scale: 1.01 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  >
                    <GlassCard className="relative overflow-hidden p-6 border-white/[0.04]">
                      <div className="relative">
                        <div className="text-[13px] font-medium text-slate-500">{s.label}</div>
                        <div className="mt-3 text-3xl font-semibold tracking-tight text-white">
                          {s.value}
                        </div>
                        <div className="mt-2 text-xs text-slate-400">{s.hint}</div>
                      </div>
                    </GlassCard>
                  </motion.div>
                )
              })}
            </motion.div>

            <motion.div variants={item} className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[13px] uppercase tracking-wider text-slate-500">Upcoming trips</div>
                      <div className="mt-1 text-xl font-semibold text-white">Next on deck</div>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-5 md:grid-cols-2">
                    {upcoming.map((t) => {
                      const a = accentClasses(t.accent)
                      const until = daysUntil(t.startDate)
                      const badgeText = until <= 0 ? 'Departing' : `In ${until}d`
                      const pct = t.budgetTotal ? clamp((t.budgetSpent / t.budgetTotal) * 100, 0, 100) : 0
                      return (
                        <motion.div
                          key={t.id}
                          whileHover={{ y: -2 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          className={`rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 hover:bg-white/[0.04] transition-colors`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="text-base font-semibold text-white">{t.name}</div>
                              <div className="mt-1.5 text-xs text-slate-400">
                                {formatDate(t.startDate)} → {formatDate(t.endDate)} • {t.destination}
                              </div>
                            </div>
                            <div className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${a.badge}`}>
                              {badgeText}
                            </div>
                          </div>

                          <div className="mt-5 grid grid-cols-2 gap-4">
                            <div>
                              <div className="text-[11px] text-slate-500">Budget</div>
                              <div className="mt-1 text-[13px] font-semibold text-white">
                                {formatCurrency(t.budgetTotal)}
                              </div>
                            </div>
                            <div>
                              <div className="text-[11px] text-slate-500">Spent</div>
                              <div className="mt-1 text-[13px] font-semibold text-white">
                                {formatCurrency(t.budgetSpent)}
                              </div>
                            </div>
                          </div>

                          <div className="mt-5">
                            <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
                              <span>Budget usage</span>
                              <span className={`${a.text}`}>{Math.round(pct)}%</span>
                            </div>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.04]">
                              <motion.div
                                className="h-full origin-left rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-400"
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: clamp(pct / 100, 0, 1) }}
                                transition={{ duration: 0.55, ease: 'easeOut' }}
                              />
                            </div>
                          </div>

                          <div className="mt-5 flex flex-wrap gap-2">
                            {t.highlights.slice(0, 3).map((h) => (
                              <span
                                key={h}
                                className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-slate-300"
                              >
                                {h}
                              </span>
                            ))}
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                </GlassCard>
              </div>

              <div className="lg:col-span-5">
                <div className="grid gap-6">
                  <GlassCard className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[13px] uppercase tracking-wider text-slate-500">Budget overview</div>
                        <div className="mt-1 text-xl font-semibold text-white">Totals</div>
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-3 gap-4">
                      <div className="rounded-xl border border-white/[0.04] bg-white/[0.02] p-4">
                        <div className="text-[11px] text-slate-500">Total</div>
                        <div className="mt-1.5 text-[13px] font-semibold text-white">
                          {formatCurrency(budgetTotals.total)}
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/[0.04] bg-white/[0.02] p-4">
                        <div className="text-[11px] text-slate-500">Spent</div>
                        <div className="mt-1.5 text-[13px] font-semibold text-white">
                          {formatCurrency(budgetTotals.spent)}
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/[0.04] bg-white/[0.02] p-4">
                        <div className="text-[11px] text-slate-500">Remaining</div>
                        <div className="mt-1.5 text-[13px] font-semibold text-white">
                          {formatCurrency(budgetTotals.remaining)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-5 md:grid-cols-2">
                      <div className="rounded-xl border border-white/[0.04] bg-white/[0.02] p-4">
                        <div className="text-xs font-medium text-slate-500">Breakdown</div>
                        <div className="mt-4 h-36">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={budgetBreakdown}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={35}
                                outerRadius={55}
                                paddingAngle={2}
                              >
                                {budgetBreakdown.map((d) => (
                                  <Cell key={d.name} fill={d.color} />
                                ))}
                              </Pie>
                              <Tooltip
                                contentStyle={{
                                  background: 'rgba(10, 10, 10, 0.95)',
                                  border: '1px solid rgba(255,255,255,0.10)',
                                  borderRadius: 8,
                                  fontSize: '12px'
                                }}
                                labelStyle={{ color: 'rgba(255,255,255,0.7)' }}
                                itemStyle={{ color: 'rgba(255,255,255,0.9)' }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.04] bg-white/[0.02] p-4">
                        <div className="text-xs font-medium text-slate-500">By trip</div>
                        <div className="mt-4 h-36">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={budgetByTrip} margin={{ left: 0, right: 0, top: 0, bottom: 0 }}>
                              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                              <XAxis
                                dataKey="name"
                                stroke="rgba(148,163,184,0.5)"
                                tickLine={false}
                                axisLine={false}
                                fontSize={11}
                              />
                              <YAxis hide />
                              <Tooltip
                                contentStyle={{
                                  background: 'rgba(10, 10, 10, 0.95)',
                                  border: '1px solid rgba(255,255,255,0.10)',
                                  borderRadius: 8,
                                  fontSize: '12px'
                                }}
                                labelStyle={{ color: 'rgba(255,255,255,0.7)' }}
                                itemStyle={{ color: 'rgba(255,255,255,0.9)' }}
                              />
                              <Bar dataKey="spent" stackId="a" fill="rgba(56, 189, 248, 0.75)" radius={[6, 6, 0, 0]} />
                              <Bar
                                dataKey="remaining"
                                stackId="a"
                                fill="rgba(217, 70, 239, 0.45)"
                                radius={[0, 0, 6, 6]}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>
                  </GlassCard>

                  <GlassCard className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[13px] uppercase tracking-wider text-slate-500">Momentum</div>
                        <div className="mt-1 text-xl font-semibold text-white">This week</div>
                      </div>
                    </div>
                    <div className="mt-6 h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ left: 8, right: 12, top: 12, bottom: 0 }}>
                          <XAxis
                            dataKey="day"
                            stroke="rgba(148,163,184,0.5)"
                            tickLine={false}
                            axisLine={false}
                            fontSize={11}
                          />
                          <YAxis hide domain={[0, 100]} />
                          <Tooltip
                            contentStyle={{
                                  background: 'rgba(10, 10, 10, 0.95)',
                                  border: '1px solid rgba(255,255,255,0.10)',
                                  borderRadius: 8,
                                  fontSize: '12px'
                                }}
                                labelStyle={{ color: 'rgba(255,255,255,0.7)' }}
                                itemStyle={{ color: 'rgba(255,255,255,0.9)' }}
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
              </div>
            </motion.div>

            <motion.div variants={item}>
              <GlassCard className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[13px] uppercase tracking-wider text-slate-500">Popular destinations</div>
                    <div className="mt-1 text-xl font-semibold text-white">Explore ideas</div>
                  </div>
                </div>

                <div className="mt-6 overflow-x-auto pb-4">
                  <div className="flex min-w-max gap-5 pr-2">
                    {popular.map((d) => {
                      const a = accentClasses(d.accent)
                      return (
                        <motion.div
                          key={d.id}
                          whileHover={{ y: -2, scale: 1.01 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          className="w-[280px] shrink-0"
                        >
                          <div className={`rounded-xl border border-white/[0.04] bg-white/[0.02] p-5 hover:bg-white/[0.04] transition-colors`}>
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="text-base font-semibold text-white">{d.name}</div>
                                <div className="mt-1 text-[13px] text-slate-400">{d.country}</div>
                              </div>
                              <div className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${a.badge}`}>
                                Best: {d.bestSeason}
                              </div>
                            </div>
                            <div className="mt-4 text-[13px] leading-relaxed text-slate-300">{d.vibe}</div>
                            <div className="mt-5 h-1.5 rounded-full bg-white/[0.04]">
                              <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-400" />
                            </div>
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          </motion.section>
        </PageTransition>
      </div>
    </AppLayout>
  )
}
