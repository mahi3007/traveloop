import type { PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import Spinner from '../components/ui/Spinner'
import { useAuth } from '../hooks/useAuth'

type Props = PropsWithChildren<{}>

export default function ProtectedRoute({ children }: Props) {
  const location = useLocation()

  const { status } = useAuth()

  if (status === 'loading') {
    return (
      <div className="min-h-full px-4 py-10">
        <div className="mx-auto flex max-w-5xl items-center justify-center">
          <div className="glass rounded-3xl p-8">
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <Spinner /> Validating session…
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}
