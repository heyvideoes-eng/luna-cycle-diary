import { motion } from 'framer-motion'

function Star({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M12 1l2.6 7.3L22 11l-7.4 2.7L12 21l-2.6-7.3L2 11l7.4-2.7L12 1z"
        fill="currentColor"
      />
    </svg>
  )
}

function Heart({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M12 21s-7.2-4.5-10-9.3C.4 8.4 2 4.5 5.6 4a5 5 0 0 1 6.4 2.6A5 5 0 0 1 18.4 4c3.6.5 5.2 4.4 3.6 7.7C19.2 16.5 12 21 12 21z"
        fill="currentColor"
      />
    </svg>
  )
}

const DECOR = [
  { Icon: Star, top: '4%', left: '8%', size: 18, delay: 0, color: 'text-hotpink' },
  { Icon: Heart, top: '12%', left: '85%', size: 14, delay: 0.4, color: 'text-cyberpurple' },
  { Icon: Star, top: '70%', left: '90%', size: 12, delay: 0.8, color: 'text-babyblue' },
  { Icon: Star, top: '85%', left: '12%', size: 20, delay: 1.2, color: 'text-lilac' },
  { Icon: Heart, top: '55%', left: '4%', size: 12, delay: 1.6, color: 'text-hotpink' },
]

/** Decorative floating sparkle/heart field — purely cosmetic, aria-hidden. */
export function SparkleField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {DECOR.map(({ Icon, top, left, size, delay, color }, i) => (
        <motion.div
          key={i}
          className={`absolute ${color} drop-shadow-sm`}
          style={{ top, left }}
          animate={{ y: [0, -10, 0], opacity: [0.5, 1, 0.5], rotate: [0, 12, 0] }}
          transition={{ duration: 4 + i, repeat: Infinity, delay, ease: 'easeInOut' }}
        >
          <Icon size={size} />
        </motion.div>
      ))}
    </div>
  )
}

export { Star, Heart }
