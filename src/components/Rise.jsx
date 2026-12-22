import { motion } from 'motion/react'

const EASE = [0.16, 1, 0.3, 1]

// Load-in: a block rises out of a clipped line box. Stagger with `delay`.
export default function Rise({ children, delay = 0, className = '' }) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '110%' }}
        animate={{ y: 0 }}
        transition={{ duration: 1, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  )
}
