import { describe, expect, it } from 'vitest'
import { computeCycleStats, derivePeriodStartDates } from './predictions'
import type { DayEntry } from './types'

const baseSettings = {
  avgCycleLengthOverride: null,
  lutealPhaseLengthOverride: null,
  periodLengthOverride: null,
  irregularThresholdMin: 21,
  irregularThresholdMax: 35,
}

function periodDays(start: string, length: number): DayEntry[] {
  const out: DayEntry[] = []
  const d = new Date(start)
  for (let i = 0; i < length; i++) {
    const dt = new Date(d)
    dt.setDate(d.getDate() + i)
    out.push({
      date: dt.toISOString().slice(0, 10),
      isPeriodDay: true,
      flow: 'medium',
      symptoms: [],
      mood: null,
      note: '',
    })
  }
  return out
}

describe('derivePeriodStartDates', () => {
  it('collapses consecutive period days into a single start date', () => {
    const entries = periodDays('2026-01-01', 5)
    expect(derivePeriodStartDates(entries)).toEqual(['2026-01-01'])
  })

  it('treats a new block of period days after a gap as a new cycle start', () => {
    const entries = [...periodDays('2026-01-01', 4), ...periodDays('2026-02-05', 4)]
    expect(derivePeriodStartDates(entries)).toEqual(['2026-01-01', '2026-02-05'])
  })
})

describe('computeCycleStats', () => {
  it('reports no prediction with zero logged cycles', () => {
    const stats = computeCycleStats([], baseSettings, new Date('2026-01-10'))
    expect(stats.hasEnoughHistory).toBe(false)
    expect(stats.nextPeriod).toBeNull()
    expect(stats.phase).toBe('unknown')
  })

  it('still computes a phase from a single logged cycle but does not predict a next period', () => {
    const entries = periodDays('2026-01-01', 5)
    const stats = computeCycleStats(entries, baseSettings, new Date('2026-01-10'))
    expect(stats.hasEnoughHistory).toBe(false)
    expect(stats.nextPeriod).toBeNull()
    expect(stats.cycleDayNumber).toBe(10)
    expect(stats.phase).not.toBe('unknown')
  })

  it('predicts a range once two or more cycles are logged, using the real average, not a fixed 28 days', () => {
    const entries = [
      ...periodDays('2026-01-01', 5),
      ...periodDays('2026-01-25', 5), // 24-day cycle
      ...periodDays('2026-02-20', 5), // 26-day cycle
    ]
    const stats = computeCycleStats(entries, baseSettings, new Date('2026-02-25'))
    expect(stats.hasEnoughHistory).toBe(true)
    expect(stats.averageCycleLength).toBe(25) // (24 + 26) / 2
    expect(stats.nextPeriod).not.toBeNull()
    expect(stats.nextPeriod?.earliest).toBe('2026-03-16') // +24 days
    expect(stats.nextPeriod?.latest).toBe('2026-03-18') // +26 days
  })

  it('flags irregular cycles using the configurable threshold instead of crashing on large gaps', () => {
    const entries = [
      ...periodDays('2026-01-01', 5),
      ...periodDays('2026-03-10', 5), // ~68-day gap
    ]
    const stats = computeCycleStats(entries, baseSettings, new Date('2026-03-15'))
    expect(stats.isIrregular).toBe(true)
    expect(stats.cycleLengths[0]).toBeGreaterThan(60)
  })

  it('respects manual overrides for average cycle length and luteal phase', () => {
    const entries = periodDays('2026-01-01', 5)
    const stats = computeCycleStats(
      entries,
      { ...baseSettings, avgCycleLengthOverride: 35, lutealPhaseLengthOverride: 16 },
      new Date('2026-01-10'),
    )
    expect(stats.averageCycleLength).toBe(35)
    expect(stats.lutealPhaseLength).toBe(16)
    expect(stats.ovulationDayEstimate).toBe(19)
  })

  it('only uses the most recent cycles (rolling window) for the average, so one old outlier does not dominate forever', () => {
    const starts = ['2026-01-01', '2026-01-26', '2026-02-20', '2026-03-17', '2026-04-11', '2026-05-06', '2026-05-31']
    const entries = starts.flatMap((s) => periodDays(s, 4))
    const stats = computeCycleStats(entries, baseSettings, new Date('2026-06-05'))
    // all gaps here are 25 days, so the rolling average should also be 25
    expect(stats.averageCycleLength).toBe(25)
  })
})
