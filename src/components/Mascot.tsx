import { motion } from 'framer-motion'
import type { Phase } from '../lib/types'

interface MascotProps {
  phase: Phase
  size?: number
}

const PHASE_FACE: Record<Phase, { eyes: string; mouth: string; blush: boolean; bob: number }> = {
  menstrual: { eyes: '⌒ ⌒', mouth: '︶', blush: true, bob: 2 },
  follicular: { eyes: '• •', mouth: '◡', blush: false, bob: 6 },
  fertile: { eyes: '★ ★', mouth: '◡', blush: true, bob: 10 },
  ovulation: { eyes: '✦ ✦', mouth: 'ᴗ', blush: true, bob: 12 },
  luteal: { eyes: '- -', mouth: '~', blush: false, bob: 4 },
  unknown: { eyes: '• •', mouth: '·', blush: false, bob: 4 },
}

const MOOD_GRADIENT: Record<Phase, string> = {
  menstrual: 'from-babypink to-hotpink',
  follicular: 'from-babyblue to-mint',
  fertile: 'from-lilac to-cyberpurple',
  ovulation: 'from-lime to-mint',
  luteal: 'from-lilac to-babyblue',
  unknown: 'from-chrome to-chrome-dark',
}

export function Mascot({ phase, size = 120 }: MascotProps) {
  const face = PHASE_FACE[phase]

  return (
    <motion.div
      className="relative mx-auto"
      style={{ width: size, height: size }}
      animate={{ y: [0, -face.bob, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div
        className={`h-full w-full rounded-[40%_60%_55%_45%/50%_45%_55%_50%] bg-gradient-to-br ${MOOD_GRADIENT[phase]} shadow-[0_10px_24px_-6px_rgba(130,80,180,0.4),inset_-6px_-6px_16px_rgba(255,255,255,0.35)]`}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 font-pixel text-2xl text-white/95">
        <span>{face.eyes}</span>
        <span className="text-lg">{face.mouth}</span>
      </div>
      {face.blush && (
        <>
          <div className="absolute top-[55%] left-[14%] h-3 w-5 rounded-full bg-white/50 blur-[2px]" />
          <div className="absolute top-[55%] right-[14%] h-3 w-5 rounded-full bg-white/50 blur-[2px]" />
        </>
      )}
      <div className="absolute top-2 left-1/4 h-4 w-6 rounded-full bg-white/60 blur-[2px]" />
    </motion.div>
  )
}
