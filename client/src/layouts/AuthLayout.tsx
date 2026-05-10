import type { PropsWithChildren } from 'react'
import { Link } from 'react-router-dom'
import AnimatedBackground from '../components/auth/AnimatedBackground'
import TravelBadges from '../components/auth/TravelBadges'
import Logo from '../components/ui/Logo'

type Props = PropsWithChildren<{
  subtitle?: string
  footer?: {
    text: string
    linkText: string
    to: string
  }
}>

export default function AuthLayout({ subtitle, footer, children }: Props) {
  return (
    <div className="relative min-h-full px-4 py-10">
      <AnimatedBackground />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="flex items-center justify-between">
          <Logo />
          <div className="hidden text-sm text-slate-400 md:block">
            {subtitle ?? 'Premium travel planning, simplified.'}
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass rounded-3xl p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-glass bg-white/[0.06] px-3 py-1 text-xs text-slate-200/90">
              <span className="h-2 w-2 rounded-full bg-cyan-300/70" />
              live itinerary loop
            </div>

            <h1 className="mt-4 text-3xl font-semibold leading-tight">
              <span className="gradient-text">Travel</span> like a system.
            </h1>
            <p className="mt-3 text-slate-300/90">
              A premium, glassy planner for routes, stays, and notes — with smooth motion
              and a futuristic dashboard.
            </p>

            <div className="mt-7 grid gap-3 text-sm text-slate-300">
              <div className="glass rounded-2xl p-4">JWT auth • PostgreSQL • Prisma</div>
              <div className="glass rounded-2xl p-4">Animated gradients • glowing cards</div>
              <div className="glass rounded-2xl p-4">Responsive layout • chart highlights</div>
            </div>

            <TravelBadges />
          </div>

          <div>
            {children}
            {footer ? (
              <div className="mt-6 text-sm text-slate-400">
                {footer.text}{' '}
                <Link className="text-cyan-300 hover:text-cyan-200" to={footer.to}>
                  {footer.linkText}
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
