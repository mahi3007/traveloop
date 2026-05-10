import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import AnimatedBackground from '../components/auth/AnimatedBackground'
import BudgetOverviewCard from '../components/budget/BudgetOverviewCard'
import BudgetStressIndicator from '../components/budget/BudgetStressIndicator'
import CategorySummaryBar from '../components/budget/CategorySummaryBar'
import DailySpendingTimeline from '../components/budget/DailySpendingTimeline'
import SpendingBreakdownChart from '../components/budget/SpendingBreakdownChart'
import PageTransition from '../components/ui/PageTransition'
import AppLayout from '../layouts/AppLayout'
import { analyzeItinerary } from '../lib/budgetEngine'
import { mockItinerary } from '../lib/itineraryMock'

const pageVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.09, duration: 0.25 },
  },
} as const

const sectionVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.32, ease: 'easeOut' as const } },
} as const

export default function BudgetAnalytics() {
  // In production this would come from a shared context/store.
  // For now, reads directly from the same mock source as ItineraryBuilder.
  const [itinerary] = useState(mockItinerary)

  const analysis = useMemo(() => analyzeItinerary(itinerary), [itinerary])

  return (
    <AppLayout title="Budget Analytics">
      <div className="relative">
        <AnimatedBackground />

        <PageTransition className="relative">
          <motion.div
            variants={pageVariants}
            initial="hidden"
            animate="show"
            className="grid gap-6"
          >
            {/* ── Overview card (full width) ── */}
            <motion.div variants={sectionVariants}>
              <BudgetOverviewCard analysis={analysis} itineraryName={itinerary.name} />
            </motion.div>

            {/* ── Stress indicator + Pie chart (side-by-side on lg) ── */}
            <motion.div
              variants={sectionVariants}
              className="grid gap-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <BudgetStressIndicator analysis={analysis} />
              </div>
              <div className="lg:col-span-8">
                <SpendingBreakdownChart analysis={analysis} />
              </div>
            </motion.div>

            {/* ── Daily spending timeline (full width) ── */}
            <motion.div variants={sectionVariants}>
              <DailySpendingTimeline analysis={analysis} />
            </motion.div>

            {/* ── Per-city breakdown bars (full width) ── */}
            <motion.div variants={sectionVariants}>
              <CategorySummaryBar analysis={analysis} />
            </motion.div>

            {/* ── Footer note ── */}
            <motion.div
              variants={sectionVariants}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.03] px-5 py-4"
            >
              <div className="flex items-start gap-3 text-xs text-slate-500">
                <span className="mt-0.5 text-base">💡</span>
                <div>
                  <span className="text-slate-400">Budget data updates live</span> as you add or edit
                  activities in the{' '}
                  <a href="/itinerary" className="text-cyan-400/80 underline hover:text-cyan-300 transition-colors">
                    Itinerary Builder
                  </a>
                  . Cost fields are optional — activities without a cost count as $0.
                </div>
              </div>
            </motion.div>
          </motion.div>
        </PageTransition>
      </div>
    </AppLayout>
  )
}
