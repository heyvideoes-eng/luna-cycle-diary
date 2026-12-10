import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import { JellyCard } from '../components/JellyCard'
import { ChromeButton } from '../components/ChromeButton'
import { SparkleField } from '../components/Sparkles'
import { deleteEntry, upsertEntry } from '../lib/db'
import { useEntry } from '../lib/hooks'
import type { Flow } from '../lib/types'

const SYMPTOM_OPTIONS = [
  'cramps',
  'headache',
  'bloating',
  'fatigue',
  'acne',
  'tender breasts',
  'backache',
  'nausea',
  'cravings',
  'insomnia',
]

const MOOD_OPTIONS = [
  { emoji: '😊', label: 'good' },
  { emoji: '😌', label: 'calm' },
  { emoji: '😐', label: 'meh' },
  { emoji: '😢', label: 'low' },
  { emoji: '😤', label: 'irritable' },
  { emoji: '🥱', label: 'tired' },
]

const FLOW_OPTIONS: { value: Flow; label: string }[] = [
  { value: 'spotting', label: 'spotting' },
  { value: 'light', label: 'light' },
  { value: 'medium', label: 'medium' },
  { value: 'heavy', label: 'heavy' },
]

export function LogEntry() {
  const navigate = useNavigate()
  const params = useParams<{ date?: string }>()
  const date = params.date ?? format(new Date(), 'yyyy-MM-dd')
  const existing = useEntry(date)

  const [isPeriodDay, setIsPeriodDay] = useState(false)
  const [flow, setFlow] = useState<Flow | null>(null)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [mood, setMood] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (existing && !loaded) {
      setIsPeriodDay(existing.isPeriodDay)
      setFlow(existing.flow)
      setSymptoms(existing.symptoms)
      setMood(existing.mood)
      setNote(existing.note)
      setLoaded(true)
    }
  }, [existing, loaded])

  function toggleSymptom(s: string) {
    setSymptoms((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
  }

  async function save() {
    await upsertEntry({ date, isPeriodDay, flow: isPeriodDay ? flow ?? 'medium' : null, symptoms, mood, note })
    navigate(-1)
  }

  async function remove() {
    await deleteEntry(date)
    navigate(-1)
  }

  return (
    <div className="relative min-h-screen pb-28">
      <SparkleField />
      <header className="px-6 pt-10 text-center">
        <h1 className="font-display text-xl font-bold">
          {format(new Date(date), 'EEEE, MMM d')}
        </h1>
      </header>

      <main className="relative mx-auto flex max-w-md flex-col gap-5 px-5 pt-4">
        <JellyCard tint="pink">
          <label className="flex items-center justify-between font-display text-sm font-semibold">
            period day?
            <input
              type="checkbox"
              className="h-5 w-5 accent-hotpink"
              checked={isPeriodDay}
              onChange={(e) => setIsPeriodDay(e.target.checked)}
            />
          </label>

          {isPeriodDay && (
            <div className="mt-4 flex flex-wrap gap-2">
              {FLOW_OPTIONS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFlow(f.value)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
                    flow === f.value ? 'bg-hotpink text-white' : 'bg-white/60 text-ink/70'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </JellyCard>

        <JellyCard tint="lilac">
          <p className="font-display text-sm font-semibold">mood</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {MOOD_OPTIONS.map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => setMood(mood === m.label ? null : m.label)}
                className={`flex flex-col items-center rounded-2xl px-3 py-2 text-xs transition ${
                  mood === m.label ? 'bg-cyberpurple/20 ring-2 ring-cyberpurple' : 'bg-white/50'
                }`}
              >
                <span className="text-xl">{m.emoji}</span>
                {m.label}
              </button>
            ))}
          </div>
        </JellyCard>

        <JellyCard tint="blue">
          <p className="font-display text-sm font-semibold">symptoms</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SYMPTOM_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleSymptom(s)}
                className={`rounded-full px-3 py-1.5 text-xs capitalize transition ${
                  symptoms.includes(s) ? 'bg-babyblue text-ink' : 'bg-white/50 text-ink/70'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </JellyCard>

        <JellyCard tint="mint">
          <p className="font-display text-sm font-semibold">note</p>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="anything you want to remember..."
            className="mt-2 w-full resize-none rounded-2xl border border-white/70 bg-white/60 p-3 text-sm outline-none focus:ring-2 focus:ring-cyberpurple"
          />
        </JellyCard>

        <div className="flex gap-3">
          <ChromeButton variant="chrome" className="flex-1" onClick={() => navigate(-1)}>
            cancel
          </ChromeButton>
          <ChromeButton className="flex-1" onClick={save}>
            save ✦
          </ChromeButton>
        </div>
        {existing && (
          <button onClick={remove} className="mx-auto text-xs text-ink/50 underline dark:text-white/60">
            delete this entry
          </button>
        )}
      </main>
    </div>
  )
}
