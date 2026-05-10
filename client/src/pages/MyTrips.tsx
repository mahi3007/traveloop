import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AnimatedBackground from '../components/auth/AnimatedBackground'
import GlassCard from '../components/ui/GlassCard'
import PageTransition from '../components/ui/PageTransition'
import AppLayout from '../layouts/AppLayout'
import { getMyTrips, deleteTrip, type TripSummary } from '../services/trips'
import CreateTripModal from '../components/trips/CreateTripModal'

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`)
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: '2-digit', year: 'numeric' }).format(d)
}

function accentClasses(accent: string) {
  switch (accent) {
    case 'cyan': return 'border-cyan-400/25 bg-cyan-400/10 text-cyan-200'
    case 'violet': return 'border-violet-400/25 bg-violet-400/10 text-violet-200'
    default: return 'border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-200'
  }
}

export default function MyTripsPage() {
  const [trips, setTrips] = useState<TripSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const navigate = useNavigate()

  const loadTrips = async () => {
    try {
      const data = await getMyTrips()
      setTrips(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTrips()
  }, [])

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!window.confirm('Are you sure you want to delete this trip?')) return
    try {
      await deleteTrip(id)
      setTrips(trips.filter(t => t.id !== id))
    } catch (e) {
      alert('Failed to delete trip')
    }
  }

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  }

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <AppLayout title="My Trips">
      <div className="relative min-h-screen pb-20">
        <AnimatedBackground />

        <PageTransition className="relative max-w-5xl mx-auto px-4 pt-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">My Trips</h1>
              <p className="mt-1 text-sm text-slate-400">Manage all your upcoming and past adventures.</p>
            </div>
            <button onClick={() => setShowModal(true)} className="tl-btn tl-btn-primary shrink-0">
              Plan New Trip
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center p-10"><div className="animate-spin h-6 w-6 border-2 border-cyan-400 border-t-transparent rounded-full" /></div>
          ) : trips.length === 0 ? (
            <GlassCard className="p-12 text-center">
              <div className="text-slate-400">No trips planned yet.</div>
              <button onClick={() => setShowModal(true)} className="mt-4 text-cyan-400 hover:text-cyan-300 font-medium">
                Create your first trip →
              </button>
            </GlassCard>
          ) : (
            <motion.div variants={container} initial="hidden" animate="show" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {trips.map(trip => (
                <motion.div key={trip.id} variants={item} whileHover={{ y: -4 }}>
                  <GlassCard className="relative p-5 h-full flex flex-col justify-between overflow-hidden group cursor-pointer" onClick={() => navigate(`/itinerary?tripId=${trip.id}`)}>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
                    <div className="relative z-10">
                      <div className="flex items-start justify-between">
                        <div className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${accentClasses(trip.accent)}`}>
                          {trip.destination}
                        </div>
                        <button onClick={(e) => handleDelete(trip.id, e)} className="text-slate-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity p-1">
                          ✕
                        </button>
                      </div>
                      <h3 className="mt-4 text-xl font-semibold text-white">{trip.name}</h3>
                      <p className="mt-1.5 text-[13px] text-slate-400">
                        {formatDate(trip.startDate)} — {formatDate(trip.endDate)}
                      </p>
                      {trip.description && (
                        <p className="mt-3 text-sm text-slate-300 line-clamp-2 leading-relaxed">
                          {trip.description}
                        </p>
                      )}
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </motion.div>
          )}
        </PageTransition>

        {showModal && (
          <CreateTripModal onClose={() => setShowModal(false)} onSuccess={() => { setShowModal(false); loadTrips(); }} />
        )}
      </div>
    </AppLayout>
  )
}
