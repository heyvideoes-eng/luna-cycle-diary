import { motion } from 'framer-motion'
import type { Phase } from '../lib/types'
import { PHASE_COPY } from '../lib/predictions'

interface OrbitWheelProps {
  cycleDayNumber: number | null
  cycleLength: number
  phase: Phase
}

const PHASE_COLORS: Record<Phase, string> = {
  menstrual: '#FF6EC7',
  follicular: '#A7D8EB',
  fertile: '#B967FF',
  ovulation: '#CCFF00',
  luteal: '#C9A7EB',
  unknown: '#C0C0C0',
}

const SIZE = 240
const STROKE = 14
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function OrbitWheel({ cycleDayNumber, cycleLength, phase }: OrbitWheelProps) {
  const progress = cycleDayNumber ? Math.min(cycleDayNumber / cycleLength, 1) : 0
  const angle = progress * 360 - 90
  const markerX = SIZE / 2 + RADIUS * Math.cos((angle * Math.PI) / 180)
  const markerY = SIZE / 2 + RADIUS * Math.sin((angle * Math.PI) / 180)
  const color = PHASE_COLORS[phase]

  return (
    <div className="relative mx-auto" style={{ width: SIZE, height: SIZE }}>
      <svg width={SIZE} height={SIZE} className="-rotate-90">
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.15}
          strokeWidth={STROKE}
        />
        <motion.circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - progress) }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${color}99)` }}
        />
      </svg>

      {cycleDayNumber !== null && (
        <motion.div
          className="absolute h-5 w-5 rounded-full border-2 border-white shadow-lg"
          style={{ left: markerX - 10, top: markerY - 10, background: color }}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {cycleDayNumber !== null ? (
          <>
            <span className="font-pixel text-4xl leading-none text-ink dark:text-white">day {cycleDayNumber}</span>
            <span className="mt-1 font-display text-sm font-semibold capitalize" style={{ color }}>
              {PHASE_COPY[phase].label}
            </span>
          </>
        ) : (
          <span className="px-6 text-center font-display text-sm text-ink/70 dark:text-white/70">
            log your period to begin
          </span>
        )}
      </div>
    </div>
  )
}
