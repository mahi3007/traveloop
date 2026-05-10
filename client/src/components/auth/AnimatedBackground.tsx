import { motion } from 'framer-motion'

export default function AnimatedBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 animated-gradient opacity-80" />
      <div className="absolute inset-0 noise opacity-[0.10]" />

      <motion.div
        className="absolute -left-24 top-24 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl"
        animate={{
          x: [0, 40, -10, 0],
          y: [0, -20, 30, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute right-[-7rem] top-[-6rem] h-[26rem] w-[26rem] rounded-full bg-fuchsia-400/18 blur-3xl"
        animate={{
          x: [0, -30, 15, 0],
          y: [0, 25, -10, 0],
          scale: [1, 0.95, 1.08, 1],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-[-10rem] left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-violet-400/16 blur-3xl"
        animate={{
          y: [0, -25, 0],
          scale: [1, 1.05, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="absolute inset-0 map-grid opacity-[0.12]" />
    </div>
  )
}
