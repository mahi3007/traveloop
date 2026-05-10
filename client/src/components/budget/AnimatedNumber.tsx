import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { formatINR } from '../../lib/budgetEngine'

export default function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  isCurrency = false,
}: {
  value: number
  prefix?: string
  suffix?: string
  isCurrency?: boolean
}) {
  const node = useMotionValue(value)

  useEffect(() => {
    const controls = animate(node, value, {
      type: 'spring',
      stiffness: 150,
      damping: 25,
      mass: 0.8,
    })
    return controls.stop
  }, [value, node])

  const formatted = useTransform(node, (latest) => {
    if (isCurrency) {
      return formatINR(Math.round(latest))
    }
    return prefix + Math.round(latest) + suffix
  })

  return <motion.span>{formatted}</motion.span>
}
