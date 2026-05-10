import { motion } from 'framer-motion'

export default function AnimatedBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 animated-gradient opacity-100" />
      <div className="absolute inset-0 noise opacity-[0.20]" />

      <motion.div
        className="absolute -left-[10%] top-[-10%] h-[40%] w-[40%] rounded-full bg-white/[0.015] blur-[100px]"
        animate={{
          x: [0, 20, 0],
          y: [0, 30, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
      
      <motion.div
        className="absolute right-[-5%] top-[20%] h-[30%] w-[30%] rounded-full bg-white/[0.015] blur-[100px]"
        animate={{
          x: [0, -20, 0],
          y: [0, -10, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="absolute inset-0 map-grid opacity-[0.25]" />
    </div>
  )
}
