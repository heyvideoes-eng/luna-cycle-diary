import { useState } from 'react'
import { motion } from 'framer-motion'
import { JellyCard } from '../components/JellyCard'
import { ChromeButton } from '../components/ChromeButton'
import { SparkleField } from '../components/Sparkles'
import { verifyPin } from '../lib/pin'

interface PinLockProps {
  pinHash: string
  onUnlock: () => void
}

export function PinLock({ pinHash, onUnlock }: PinLockProps) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const [checking, setChecking] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setChecking(true)
    const ok = await verifyPin(pin, pinHash)
    setChecking(false)
    if (ok) {
      onUnlock()
    } else {
      setError(true)
      setPin('')
      setTimeout(() => setError(false), 900)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center p-6">
      <SparkleField />
      <JellyCard tint="lilac" className="w-full max-w-sm text-center">
        <h1 className="font-display text-2xl font-bold">✦ welcome back ✦</h1>
        <p className="mt-1 mb-6 text-sm text-ink/60 dark:text-white/70">enter your pin to open your diary</p>
        <motion.form
          onSubmit={handleSubmit}
          animate={error ? { x: [-8, 8, -8, 8, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center gap-4"
        >
          <input
            autoFocus
            inputMode="numeric"
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
            className="w-40 rounded-full border border-white/70 bg-white/70 px-5 py-3 text-center font-pixel text-2xl tracking-[0.4em] outline-none focus:ring-2 focus:ring-cyberpurple"
            placeholder="····"
          />
          <ChromeButton type="submit" disabled={!pin || checking}>
            unlock ✦
          </ChromeButton>
        </motion.form>
      </JellyCard>
    </div>
  )
}
