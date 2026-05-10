import { motion } from 'framer-motion'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createTrip } from '../../services/trips'

type Props = {
  onClose: () => void
  onSuccess: () => void
}

export default function CreateTripModal({ onClose, onSuccess }: Props) {
  const [name, setName] = useState('')
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const trip = await createTrip({ name, destination, startDate, endDate, description })
      onSuccess()
      navigate(`/itinerary?tripId=${trip.id}`)
    } catch (err) {
      console.error(err)
      alert('Failed to create trip')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl"
      >
        <div className="border-b border-white/10 bg-white/5 p-5">
          <h2 className="text-lg font-semibold text-white">Plan New Trip</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-5">
          <div className="grid gap-4">
            <label className="grid gap-2 text-sm">
              <span className="text-slate-300">Trip Name</span>
              <input
                className="tl-input"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Summer in Tokyo"
              />
            </label>
            <label className="grid gap-2 text-sm">
              <span className="text-slate-300">Destination (optional)</span>
              <input
                className="tl-input"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Japan"
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="grid gap-2 text-sm">
                <span className="text-slate-300">Start Date</span>
                <input
                  className="tl-input"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </label>
              <label className="grid gap-2 text-sm">
                <span className="text-slate-300">End Date</span>
                <input
                  className="tl-input"
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </label>
            </div>
            <label className="grid gap-2 text-sm">
              <span className="text-slate-300">Description (optional)</span>
              <textarea
                className="tl-input"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's the vibe?"
              />
            </label>
          </div>
          <div className="mt-6 flex items-center justify-end gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="tl-btn tl-btn-primary py-2"
            >
              {loading ? 'Creating...' : 'Create Trip'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
