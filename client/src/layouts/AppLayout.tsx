import type { PropsWithChildren } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Logo from '../components/ui/Logo'
import { useAuth } from '../hooks/useAuth'

type Props = PropsWithChildren<{
  title?: string
}>

export default function AppLayout({ title, children }: Props) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  function onLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const navLinks = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'My Trips', path: '/trips' },
    { label: 'Itinerary', path: '/itinerary' },
    { label: 'Budget', path: '/budget' },
  ]

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-10 border-b border-white/5 bg-[#050505]/70 backdrop-blur-lg">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6">
            <Logo />
            <nav className="hidden items-center gap-1 md:flex">
              {navLinks.map((link) => {
                const active = location.pathname === link.path
                return (
                  <button
                    key={link.path}
                    type="button"
                    onClick={() => navigate(link.path)}
                    className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition-all ${
                      active
                        ? 'bg-white/10 text-white'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`}
                  >
                    {link.label}
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {title ? <div className="hidden text-sm text-slate-300 md:block">{title}</div> : null}
            {user ? (
              <div className="hidden text-xs text-slate-400 md:block">{user.email}</div>
            ) : null}
            <button className="tl-btn" type="button" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  )
}
