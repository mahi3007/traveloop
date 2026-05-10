import type { PropsWithChildren } from 'react'
import { motion } from 'framer-motion'

type Props = PropsWithChildren<{
  className?: string
}>

export default function PageTransition({ className, children }: Props) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
