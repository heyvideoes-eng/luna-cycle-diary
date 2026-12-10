import { useMemo } from 'react'
import { JellyCard } from '../components/JellyCard'
import { useAllEntries, useSettings } from '../lib/hooks'
import { computeCycleStats } from '../lib/predictions'

export function Insights() {
  const settings = useSettings()
  const entries = useAllEntries()
  const stats = useMemo(() => computeCycleStats(entries ?? [], settings), [entries, settings])

  const symptomCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const e of entries ?? []) {
      for (const s of e.symptoms) counts.set(s, (counts.get(s) ?? 0) + 1)
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])
  }, [entries])

  const maxLen = Math.max(...stats.cycleLengths, 35, 1)

  return (
    <div className="relative min-h-screen pb-28">
      <header className="px-6 pt-10 text-center">
        <h1 className="font-display text-xl font-bold">insights ✦</h1>
      </header>

      <main className="mx-auto flex max-w-md flex-col gap-5 px-5 pt-4">
        <JellyCard tint="blue">
          <p className="font-display text-sm font-semibold">cycle length over time</p>
          {stats.cycleLengths.length === 0 ? (
            <p className="mt-3 text-xs text-ink/60 dark:text-white/70">
              log at least two periods to see a trend here.
            </p>
          ) : (
            <div className="mt-4 flex h-32 items-end gap-2">
              {stats.cycleLengths.map((len, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-cyberpurple to-babyblue"
                    style={{ height: `${(len / maxLen) * 100}%` }}
                  />
                  <span className="font-pixel text-sm">{len}</span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <Stat label="average length" value={`${stats.averageCycleLength}d`} />
            <Stat label="typical period" value={`${stats.periodLength}d`} />
          </div>
          {stats.isIrregular && (
            <p className="mt-3 text-center text-xs text-ink/50 dark:text-white/60">
              some recent cycles fall outside {settings.irregularThresholdMin}–{settings.irregularThresholdMax} days — totally normal, luna just widens her guesses when this happens.
            </p>
          )}
        </JellyCard>

        <JellyCard tint="pink">
          <p className="font-display text-sm font-semibold">most logged symptoms</p>
          {symptomCounts.length === 0 ? (
            <p className="mt-3 text-xs text-ink/60 dark:text-white/70">no symptoms logged yet.</p>
          ) : (
            <div className="mt-3 flex flex-col gap-2">
              {symptomCounts.slice(0, 6).map(([s, count]) => (
                <div key={s} className="flex items-center gap-2">
                  <span className="w-24 shrink-0 text-xs capitalize">{s}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/50">
                    <div
                      className="h-full rounded-full bg-hotpink"
                      style={{ width: `${(count / symptomCounts[0][1]) * 100}%` }}
                    />
                  </div>
                  <span className="font-pixel text-xs">{count}</span>
                </div>
              ))}
            </div>
          )}
        </JellyCard>
      </main>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/50 py-3">
      <p className="font-pixel text-2xl">{value}</p>
      <p className="text-[10px] text-ink/60 dark:text-white/70">{label}</p>
    </div>
  )
}
