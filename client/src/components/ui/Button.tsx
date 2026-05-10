import type { PropsWithChildren } from 'react'

type Variant = 'default' | 'primary'

type Props = PropsWithChildren<{
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: () => void
  variant?: Variant
  className?: string
}>

export default function Button({
  type = 'button',
  disabled,
  onClick,
  variant = 'default',
  className,
  children,
}: Props) {
  const base = 'tl-btn'
  const v = variant === 'primary' ? 'tl-btn-primary' : ''

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${v} ${disabled ? 'opacity-70' : ''} ${className ?? ''}`}
    >
      {children}
    </button>
  )
}
