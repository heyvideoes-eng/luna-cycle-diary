import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { JellyCard } from '../components/JellyCard'
import { ChromeButton } from '../components/ChromeButton'
import { Mascot } from '../components/Mascot'
import { SparkleField } from '../components/Sparkles'
import { saveSettings, upsertEntry } from '../lib/db'
import { hashPin } from '../lib/pin'
import { DEFAULT_SETTINGS } from '../lib/types'

type Step = 'welcome' | 'name' | 'history' | 'pin' | 'done'

export function Onboarding() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('welcome')
  const [name, setName] = useState('Vanshika')
  const [lastPeriod, setLastPeriod] = useState('')
  const [avgLength, setAvgLength] = useState('')
  const [wantsPin, setWantsPin] = useState(true)
  const [pin, setPin] = useState('')

  async function finish() {
    const settings = {
      ...DEFAULT_SETTINGS,
      name: name.trim() || 'friend',
      avgCycleLengthOverride: avgLength ? Number(avgLength) : null,
      pinEnabled: wantsPin && pin.length >= 4,
      pin: wantsPin && pin.length >= 4 ? await hashPin(pin) : null,
      onboarded: true,
    }
    await saveSettings(settings)

    if (lastPeriod) {
      await upsertEntry({
        date: lastPeriod,
        isPeriodDay: true,
        flow: 'medium',
        symptoms: [],
        mood: null,
        note: '',
      })
    }

    navigate('/', { replace: true })
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center p-6">
      <SparkleField />

      {step === 'welcome' && (
        <JellyCard tint="pink" className="w-full max-w-sm text-center">
          <Mascot phase="fertile" size={110} />
          <h1 className="mt-4 font-display text-2xl font-bold">hi! i'm luna ✦</h1>
          <p className="mt-2 text-sm text-ink/70 dark:text-white/70">
            your own cute, private cycle diary. just for you — nothing leaves your phone.
          </p>
          <ChromeButton className="mt-6" onClick={() => setStep('name')}>
            let's set it up ✦
          </ChromeButton>
        </JellyCard>
      )}

      {step === 'name' && (
        <JellyCard tint="lilac" className="w-full max-w-sm text-center">
          <h1 className="font-display text-xl font-bold">what should i call you?</h1>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-4 w-full rounded-full border border-white/70 bg-white/70 px-5 py-3 text-center font-display text-lg outline-none focus:ring-2 focus:ring-cyberpurple"
            placeholder="your name"
          />
          <ChromeButton className="mt-6" onClick={() => setStep('history')} disabled={!name.trim()}>
            next ✦
          </ChromeButton>
        </JellyCard>
      )}

      {step === 'history' && (
        <JellyCard tint="blue" className="w-full max-w-sm text-center">
          <h1 className="font-display text-xl font-bold">a little history (optional)</h1>
          <p className="mt-1 text-xs text-ink/60 dark:text-white/70">
            this helps luna make better guesses. skip it if you're not sure — you can always add it later.
          </p>
          <label className="mt-5 block text-left font-display text-sm font-semibold">
            when did your last period start?
          </label>
          <input
            type="date"
            max={format(new Date(), 'yyyy-MM-dd')}
            value={lastPeriod}
            onChange={(e) => setLastPeriod(e.target.value)}
            className="mt-1 w-full rounded-full border border-white/70 bg-white/70 px-5 py-3 text-center outline-none focus:ring-2 focus:ring-cyberpurple"
          />
          <label className="mt-4 block text-left font-display text-sm font-semibold">
            average cycle length in days (if you know it)
          </label>
          <input
            type="number"
            min={15}
            max={60}
            value={avgLength}
            onChange={(e) => setAvgLength(e.target.value)}
            placeholder="e.g. 29"
            className="mt-1 w-full rounded-full border border-white/70 bg-white/70 px-5 py-3 text-center outline-none focus:ring-2 focus:ring-cyberpurple"
          />
          <ChromeButton className="mt-6" onClick={() => setStep('pin')}>
            next ✦
          </ChromeButton>
        </JellyCard>
      )}

      {step === 'pin' && (
        <JellyCard tint="mint" className="w-full max-w-sm text-center">
          <h1 className="font-display text-xl font-bold">keep it private?</h1>
          <p className="mt-1 text-xs text-ink/60 dark:text-white/70">
            set a pin so only you can open the app. you can change this anytime in settings.
          </p>
          <label className="mt-4 flex items-center justify-center gap-2 font-display text-sm font-semibold">
            <input type="checkbox" checked={wantsPin} onChange={(e) => setWantsPin(e.target.checked)} />
            yes, lock it with a pin
          </label>
          {wantsPin && (
            <input
              inputMode="numeric"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
              placeholder="4+ digit pin"
              className="mt-3 w-40 mx-auto block rounded-full border border-white/70 bg-white/70 px-5 py-3 text-center font-pixel text-2xl tracking-[0.3em] outline-none focus:ring-2 focus:ring-cyberpurple"
            />
          )}
          <ChromeButton className="mt-6" onClick={finish} disabled={wantsPin && pin.length < 4}>
            start my diary ✦
          </ChromeButton>
        </JellyCard>
      )}
    </div>
  )
}
