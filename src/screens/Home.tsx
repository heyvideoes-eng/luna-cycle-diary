import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { JellyCard } from '../components/JellyCard'
import { ChromeButton } from '../components/ChromeButton'
import { Mascot } from '../components/Mascot'
import { OrbitWheel } from '../components/OrbitWheel'
import { SparkleField } from '../components/Sparkles'
import { useAllEntries, useSettings } from '../lib/hooks'
import { computeCycleStats, PHASE_COPY } from '../lib/predictions'

export function Home() {
  const navigate = useNavigate()
  const settings = useSettings()
  const entries = useAllEntries()

  const stats = useMemo(() => computeCycleStats(entries ?? [], settings), [entries, settings])

  const [noteIndex, setNoteIndex] = useState(0)
  useEffect(() => {
    if (stats.phase !== 'menstrual') return
    const id = setInterval(() => setNoteIndex((n) => n + 1), 8000)
    return () => clearInterval(id)
  }, [stats.phase])

  const notes = settings.affectionateNotes.length ? settings.affectionateNotes : ['take it easy today ✦']
  const note = notes[noteIndex % notes.length]

  return (
    <div className="relative min-h-screen pb-28">
      <SparkleField />

      <header className="relative px-6 pt-10 text-center">
        <p className="font-display text-sm font-semibold text-ink/60 dark:text-white/70">
          hey {settings.name} ✦ {format(new Date(), 'EEEE, MMM d')}
        </p>
      </header>

      <main className="relative mx-auto flex max-w-md flex-col gap-5 px-5 pt-4">
        <JellyCard tint="lilac">
          <OrbitWheel cycleDayNumber={stats.cycleDayNumber} cycleLength={stats.averageCycleLength} phase={stats.phase} />
          <p className="mt-3 text-center text-xs text-ink/60 dark:text-white/70">{PHASE_COPY[stats.phase].blurb}</p>
        </JellyCard>

        <div className="flex items-center gap-4">
          <JellyCard tint="pink" className="flex-1 !p-4 text-center">
            <Mascot phase={stats.phase} size={72} />
          </JellyCard>
          <JellyCard tint="blue" className="flex-1 !p-4 text-center">
            {stats.nextPeriod ? (
              <>
                <p className="font-display text-xs font-semibold text-ink/60 dark:text-white/70">next period</p>
                <p className="mt-1 font-pixel text-xl">
                  {format(new Date(stats.nextPeriod.earliest), 'MMM d')}–{format(new Date(stats.nextPeriod.latest), 'MMM d')}
                </p>
                {stats.isIrregular && <p className="mt-1 text-[10px] text-ink/50 dark:text-white/60">cycle looks irregular — range may shift</p>}
              </>
            ) : (
              <p className="text-xs text-ink/60 dark:text-white/70">log one more period to unlock predictions ✦</p>
            )}
          </JellyCard>
        </div>

        {stats.phase === 'menstrual' && (
          <JellyCard tint="mint" className="text-center">
            <p className="font-display text-sm">{note}</p>
          </JellyCard>
        )}

        <ChromeButton className="mx-auto" onClick={() => navigate('/log')}>
          + log today ✦
        </ChromeButton>
      </main>
    </div>
  )
}
