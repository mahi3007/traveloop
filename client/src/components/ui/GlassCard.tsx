import type { PropsWithChildren } from 'react'

type Props = PropsWithChildren<{
  className?: string
}>

export default function GlassCard({ className, children }: Props) {
  return <div className={`glass glass-hover rounded-2xl ${className ?? ''}`}>{children}</div>
}
