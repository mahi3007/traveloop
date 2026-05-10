import type { PropsWithChildren, ReactNode } from 'react'

type Props = PropsWithChildren<{
  title: string
  subtitle?: string
  topRight?: ReactNode
}>

export default function AuthCard({ title, subtitle, topRight, children }: Props) {
  return (
    <div className="glass rounded-3xl p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
        </div>
        {topRight}
      </div>

      <div className="mt-6">{children}</div>
    </div>
  )
}
