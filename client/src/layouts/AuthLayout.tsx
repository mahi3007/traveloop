import type { PropsWithChildren } from 'react'
import { Link } from 'react-router-dom'
import AnimatedBackground from '../components/auth/AnimatedBackground'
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

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 items-center">
          <div className="pr-0 lg:pr-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              Traveloop 2.0
            </div>

            <h1 className="mt-6 text-4xl font-medium tracking-tight text-white sm:text-5xl lg:leading-[1.1]">
              Plan your journey <br />
              <span className="text-slate-500">with precision.</span>
            </h1>
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-slate-400">
              The premier toolkit for route mapping, day-by-day itineraries, and real-time budget intelligence. Experience travel planning that feels like a modern SaaS.
            </p>

            <div className="mt-10 grid gap-4 text-[13px] text-slate-400">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.03] border border-white/5 text-slate-300">✓</div>
                <span>End-to-end itinerary builder with drag &amp; drop</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.03] border border-white/5 text-slate-300">✓</div>
                <span>Real-time budget tracking &amp; anomaly detection</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.03] border border-white/5 text-slate-300">✓</div>
                <span>Premium glassmorphic interface built for speed</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-b from-white/[0.04] to-transparent opacity-50 blur-lg" />
            <div className="relative">
              {children}
              {footer ? (
                <div className="mt-6 text-center text-[13px] text-slate-500">
                  {footer.text}{' '}
                  <Link className="font-medium text-slate-300 hover:text-white transition-colors" to={footer.to}>
                    {footer.linkText}
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
