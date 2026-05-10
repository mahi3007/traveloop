import type { PropsWithChildren, ReactNode } from 'react'

type Props = PropsWithChildren<{
  title: string
  subtitle?: string
  topRight?: ReactNode
}>

export default function AuthCard({ title, subtitle, topRight, children }: Props) {
  return (
    <div className="glass rounded-[1.5rem] p-7 sm:p-10 shadow-2xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-white">{title}</h2>
          {subtitle ? <p className="mt-1.5 text-[13px] text-slate-400">{subtitle}</p> : null}
        </div>
        {topRight}
      </div>

      <div className="mt-8">{children}</div>
    </div>
  )
}
