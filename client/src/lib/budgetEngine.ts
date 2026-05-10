import type { ActivityMock, CityMock, ItineraryMock } from './itineraryMock'

// ── Types ─────────────────────────────────────────────────────────────────────

export type SpendingHealth = 'healthy' | 'warning' | 'critical' | 'over'

export type CategoryBreakdown = {
  tag: ActivityMock['tag']
  totalCost: number
  activityCount: number
  color: string
  percentage: number
}

export type CityBudgetSummary = {
  cityId: string
  city: string
  country: string
  accent: CityMock['accent']
  spent: number
  budget: number
  remaining: number
  utilizationPct: number
  health: SpendingHealth
  activityCount: number
  days: number
  dailyAvg: number
}

export type DailySpend = {
  date: string
  label: string         // "Jun 14"
  dayLabel: string      // "D1"
  city: string
  total: number
  activities: { title: string; cost: number; tag: ActivityMock['tag'] }[]
}

export type BudgetAnalysis = {
  totalBudget: number
  totalSpent: number
  totalRemaining: number
  overallPct: number
  health: SpendingHealth
  stressScore: number       // 0-100
  cityBreakdowns: CityBudgetSummary[]
  categoryBreakdowns: CategoryBreakdown[]
  dailySpend: DailySpend[]
  avgDailyCost: number
  peakDay: DailySpend | null
  overBudgetCities: CityBudgetSummary[]
}

// ── Constants ─────────────────────────────────────────────────────────────────

export const TAG_COLORS: Record<ActivityMock['tag'], string> = {
  Food: 'rgba(251,191,36,0.85)',
  Culture: 'rgba(56,189,248,0.85)',
  Nature: 'rgba(52,211,153,0.85)',
  Transit: 'rgba(148,163,184,0.85)',
  Night: 'rgba(167,139,250,0.85)',
}

export const TAG_CHART_COLORS: Record<ActivityMock['tag'], string> = {
  Food: '#fbbf24',
  Culture: '#38bdf8',
  Nature: '#34d399',
  Transit: '#94a3b8',
  Night: '#a78bfa',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function daysBetween(start: string, end: string): number {
  const s = new Date(`${start}T00:00:00`)
  const e = new Date(`${end}T00:00:00`)
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / 86_400_000))
}

function addDays(base: string, n: number): string {
  const d = new Date(`${base}T00:00:00`)
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

function shortDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(d)
}

export function healthFromPct(pct: number): SpendingHealth {
  if (pct >= 100) return 'over'
  if (pct >= 85) return 'critical'
  if (pct >= 65) return 'warning'
  return 'healthy'
}

export function healthColor(health: SpendingHealth): string {
  switch (health) {
    case 'over': return '#f87171'      // rose-400
    case 'critical': return '#fb923c'  // orange-400
    case 'warning': return '#facc15'   // yellow-400
    default: return '#34d399'          // emerald-400
  }
}

export function healthLabel(health: SpendingHealth): string {
  switch (health) {
    case 'over': return 'Over budget'
    case 'critical': return 'Critical'
    case 'warning': return 'Watch it'
    default: return 'On track'
  }
}

export function formatINR(n: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n)
}

// ── Core engine ───────────────────────────────────────────────────────────────

export function analyzeItinerary(itinerary: ItineraryMock): BudgetAnalysis {
  const totalBudget = itinerary.totalBudget ?? 0

  // ── Category breakdown ──────────────────────────────────────────────────────
  const tagMap = new Map<ActivityMock['tag'], { cost: number; count: number }>()
  let totalSpent = 0

  for (const city of itinerary.cities) {
    for (const act of city.activities) {
      const cost = act.cost ?? 0
      totalSpent += cost
      const entry = tagMap.get(act.tag) ?? { cost: 0, count: 0 }
      tagMap.set(act.tag, { cost: entry.cost + cost, count: entry.count + 1 })
    }
  }

  const categoryBreakdowns: CategoryBreakdown[] = (
    ['Food', 'Culture', 'Nature', 'Transit', 'Night'] as ActivityMock['tag'][]
  )
    .map((tag) => {
      const entry = tagMap.get(tag) ?? { cost: 0, count: 0 }
      return {
        tag,
        totalCost: entry.cost,
        activityCount: entry.count,
        color: TAG_COLORS[tag],
        percentage: totalSpent > 0 ? Math.round((entry.cost / totalSpent) * 100) : 0,
      }
    })
    .filter((c) => c.totalCost > 0)

  // ── City breakdowns ─────────────────────────────────────────────────────────
  const cityBreakdowns: CityBudgetSummary[] = itinerary.cities.map((city) => {
    const spent = city.activities.reduce((s, a) => s + (a.cost ?? 0), 0)
    const budget = city.budget ?? 0
    const remaining = Math.max(0, budget - spent)
    const utilizationPct = budget > 0 ? Math.round((spent / budget) * 100) : 0
    const days = daysBetween(city.startDate, city.endDate)
    return {
      cityId: city.id,
      city: city.city,
      country: city.country,
      accent: city.accent,
      spent,
      budget,
      remaining,
      utilizationPct,
      health: healthFromPct(utilizationPct),
      activityCount: city.activities.length,
      days,
      dailyAvg: days > 0 ? Math.round(spent / days) : 0,
    }
  })

  // ── Daily spend timeline ────────────────────────────────────────────────────
  const dailySpend: DailySpend[] = []
  let globalDayIdx = 0

  for (const city of itinerary.cities) {
    const numDays = daysBetween(city.startDate, city.endDate)
    for (let d = 0; d < numDays; d++) {
      const date = addDays(city.startDate, d)
      const acts = city.activities
        .filter((a) => a.dayIndex === d)
        .map((a) => ({ title: a.title, cost: a.cost ?? 0, tag: a.tag }))
      const total = acts.reduce((s, a) => s + a.cost, 0)
      dailySpend.push({
        date,
        label: shortDate(date),
        dayLabel: `D${globalDayIdx + 1}`,
        city: city.city,
        total,
        activities: acts,
      })
      globalDayIdx++
    }
  }

  // ── Derived metrics ─────────────────────────────────────────────────────────
  const totalRemaining = Math.max(0, totalBudget - totalSpent)
  const overallPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0
  const health = healthFromPct(overallPct)

  // Stress score: 0 (no stress) → 100 (catastrophic)
  // Weighted blend of: utilization (60%), over-budget cities (30%), daily spikes (10%)
  const utilizationStress = Math.min(100, overallPct)
  const overBudgetCities = cityBreakdowns.filter((c) => c.health === 'over' || c.health === 'critical')
  const cityStress = Math.min(100, (overBudgetCities.length / Math.max(1, cityBreakdowns.length)) * 100)
  const avgDaily = dailySpend.length > 0 ? totalSpent / dailySpend.length : 0
  const maxDaily = Math.max(...dailySpend.map((d) => d.total), 0)
  const spikeStress = avgDaily > 0 ? Math.min(100, ((maxDaily - avgDaily) / avgDaily) * 50) : 0
  const stressScore = Math.round(utilizationStress * 0.6 + cityStress * 0.3 + spikeStress * 0.1)

  const peakDay = dailySpend.reduce<DailySpend | null>((best, d) => {
    return !best || d.total > best.total ? d : best
  }, null)

  return {
    totalBudget,
    totalSpent,
    totalRemaining,
    overallPct,
    health,
    stressScore,
    cityBreakdowns,
    categoryBreakdowns,
    dailySpend,
    avgDailyCost: dailySpend.length > 0 ? Math.round(totalSpent / dailySpend.length) : 0,
    peakDay,
    overBudgetCities,
  }
}
