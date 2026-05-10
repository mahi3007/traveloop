import { AnimatePresence } from 'framer-motion'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Dashboard from '../pages/Dashboard'
import ItineraryBuilder from '../pages/ItineraryBuilder'
import BudgetAnalytics from '../pages/BudgetAnalytics'
import MyTripsPage from '../pages/MyTrips'
import Login from '../pages/Login'
import Signup from '../pages/Signup'
import Spinner from '../components/ui/Spinner'
import { useAuth } from '../hooks/useAuth'
import ProtectedRoute from './ProtectedRoute'

export default function AppRouter() {
  const location = useLocation()
  const { status } = useAuth()

  if (status === 'loading') {
    return (
      <div className="min-h-full px-4 py-10">
        <div className="mx-auto flex max-w-5xl items-center justify-center">
          <div className="glass rounded-3xl p-8">
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <Spinner /> Starting Traveloop…
            </div>
          </div>
        </div>
      </div>
    )
  }

  const authed = status === 'authenticated'

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Navigate to={authed ? '/dashboard' : '/login'} replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips"
          element={
            <ProtectedRoute>
              <MyTripsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/itinerary"
          element={
            <ProtectedRoute>
              <ItineraryBuilder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/budget"
          element={
            <ProtectedRoute>
              <BudgetAnalytics />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}
