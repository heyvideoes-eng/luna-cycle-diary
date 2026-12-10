import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns'
import { JellyCard } from '../components/JellyCard'
import { useAllEntries, useSettings } from '../lib/hooks'
import { computeCycleStats } from '../lib/predictions'

export function CalendarView() {
  const navigate = useNavigate()
  const settings = useSettings()
  const entries = useAllEntries()
  const [cursor, setCursor] = useState(new Date())

  const stats = useMemo(() => computeCycleStats(entries ?? [], settings), [entries, settings])

  const periodDates = useMemo(() => new Set((entries ?? []).filter((e) => e.isPeriodDay).map((e) => e.date)), [entries])

  const fertileAndOvulationDates = useMemo(() => {
    const fertile = new Set<string>()
    const ovulation = new Set<string>()
    if (stats.lastPeriodStart && stats.ovulationDayEstimate) {
      const base = parseISO(stats.lastPeriodStart)
      const ovDate = addDays(base, stats.ovulationDayEstimate - 1)
      ovulation.add(format(ovDate, 'yyyy-MM-dd'))
      for (let d = -5; d <= 1; d++) {
        fertile.add(format(addDays(ovDate, d), 'yyyy-MM-dd'))
      }
    }
    return { fertile, ovulation }
  }, [stats.lastPeriodStart, stats.ovulationDayEstimate])

  const predictedPeriodDates = useMemo(() => {
    const out = new Set<string>()
    if (stats.nextPeriod) {
      const start = parseISO(stats.nextPeriod.earliest)
      const end = parseISO(stats.nextPeriod.latest)
      for (let d = start; d <= end; d = addDays(d, 1)) out.add(format(d, 'yyyy-MM-dd'))
    }
    return out
  }, [stats.nextPeriod])

  const gridStart = startOfWeek(startOfMonth(cursor))
  const gridEnd = endOfWeek(endOfMonth(cursor))
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd })

  return (
    <div className="relative min-h-screen pb-28">
      <header className="flex items-center justify-between px-6 pt-10">
        <button onClick={() => setCursor((c) => subMonths(c, 1))} className="px-3 py-1 text-lg">
          ‹
        </button>
        <h1 className="font-display text-lg font-bold">{format(cursor, 'MMMM yyyy')}</h1>
        <button onClick={() => setCursor((c) => addMonths(c, 1))} className="px-3 py-1 text-lg">
          ›
        </button>
      </header>

      <main className="mx-auto max-w-md px-5 pt-4">
        <JellyCard tint="lilac">
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-ink/50 dark:text-white/60">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i}>{d}</div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-1">
            {days.map((day) => {
              const key = format(day, 'yyyy-MM-dd')
              const inMonth = isSameMonth(day, cursor)
              const isPeriod = periodDates.has(key)
              const isPredicted = !isPeriod && predictedPeriodDates.has(key)
              const isOvulation = fertileAndOvulationDates.ovulation.has(key)
              const isFertile = !isOvulation && fertileAndOvulationDates.fertile.has(key)

              let classes = 'bg-white/40 text-ink/70 dark:text-white/70'
              if (isPeriod) classes = 'bg-hotpink text-white shadow'
              else if (isOvulation) classes = 'bg-lime text-ink shadow'
              else if (isFertile) classes = 'bg-cyberpurple/30 text-ink'
              else if (isPredicted) classes = 'border-2 border-dashed border-hotpink/60 text-ink/70'

              return (
                <button
                  key={key}
                  onClick={() => navigate(`/log/${key}`)}
                  className={`relative flex aspect-square items-center justify-center rounded-xl text-xs font-semibold transition ${classes} ${
                    inMonth ? '' : 'opacity-30'
                  } ${isToday(day) ? 'ring-2 ring-ink/40 dark:ring-white/60' : ''}`}
                >
                  {format(day, 'd')}
                </button>
              )
            })}
          </div>
        </JellyCard>

        <div className="mt-4 flex flex-wrap justify-center gap-3 text-[11px] text-ink/60 dark:text-white/70">
          <Legend swatch="bg-hotpink" label="period" />
          <Legend swatch="border-2 border-dashed border-hotpink/60" label="predicted" />
          <Legend swatch="bg-cyberpurple/30" label="fertile window" />
          <Legend swatch="bg-lime" label="ovulation (est.)" />
        </div>
      </main>
    </div>
  )
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded-full ${swatch}`} />
      {label}
    </div>
  )
}
