import { differenceInCalendarDays, addDays, parseISO, formatISO } from 'date-fns'
import type { DayEntry, Phase, UserSettings } from './types'

const DEFAULT_AVG_CYCLE = 29
const DEFAULT_LUTEAL = 14
const DEFAULT_PERIOD_LENGTH = 5
const ROLLING_WINDOW = 6
const MIN_CYCLES_FOR_PREDICTION = 2

export interface CycleStats {
  /** Start date (ISO) of every logged period, oldest first */
  periodStartDates: string[]
  /** Length in days between each consecutive pair of period starts */
  cycleLengths: number[]
  averageCycleLength: number
  lutealPhaseLength: number
  periodLength: number
  isIrregular: boolean
  hasEnoughHistory: boolean
  lastPeriodStart: string | null
  cycleDayNumber: number | null
  phase: Phase
  ovulationDayEstimate: number | null
  nextPeriod: { earliest: string; expected: string; latest: string } | null
}

/** Collapses consecutive isPeriodDay entries into the date each period started. */
export function derivePeriodStartDates(entries: DayEntry[]): string[] {
  const periodDates = entries
    .filter((e) => e.isPeriodDay)
    .map((e) => e.date)
    .sort()

  const starts: string[] = []
  let prev: string | null = null
  for (const date of periodDates) {
    if (prev === null || differenceInCalendarDays(parseISO(date), parseISO(prev)) > 1) {
      starts.push(date)
    }
    prev = date
  }
  return starts
}

function average(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0) / nums.length
}

export function computeCycleStats(
  entries: DayEntry[],
  settings: Pick<
    UserSettings,
    | 'avgCycleLengthOverride'
    | 'lutealPhaseLengthOverride'
    | 'periodLengthOverride'
    | 'irregularThresholdMin'
    | 'irregularThresholdMax'
  >,
  today: Date = new Date(),
): CycleStats {
  const periodStartDates = derivePeriodStartDates(entries)

  const allCycleLengths: number[] = []
  for (let i = 1; i < periodStartDates.length; i++) {
    allCycleLengths.push(
      differenceInCalendarDays(parseISO(periodStartDates[i]), parseISO(periodStartDates[i - 1])),
    )
  }
  const recentCycleLengths = allCycleLengths.slice(-ROLLING_WINDOW)

  const hasEnoughHistory = periodStartDates.length >= MIN_CYCLES_FOR_PREDICTION

  const averageCycleLength =
    settings.avgCycleLengthOverride ??
    (recentCycleLengths.length ? Math.round(average(recentCycleLengths)) : DEFAULT_AVG_CYCLE)

  const lutealPhaseLength = settings.lutealPhaseLengthOverride ?? DEFAULT_LUTEAL

  const loggedPeriodLengths = computeLoggedPeriodLengths(entries, periodStartDates)
  const periodLength =
    settings.periodLengthOverride ??
    (loggedPeriodLengths.length ? Math.round(average(loggedPeriodLengths)) : DEFAULT_PERIOD_LENGTH)

  const isIrregular = recentCycleLengths.some(
    (len) => len < settings.irregularThresholdMin || len > settings.irregularThresholdMax,
  )

  const lastPeriodStart = periodStartDates.length ? periodStartDates[periodStartDates.length - 1] : null

  let cycleDayNumber: number | null = null
  let phase: Phase = 'unknown'
  let ovulationDayEstimate: number | null = null
  let nextPeriod: CycleStats['nextPeriod'] = null

  if (lastPeriodStart) {
    cycleDayNumber = differenceInCalendarDays(today, parseISO(lastPeriodStart)) + 1
    ovulationDayEstimate = averageCycleLength - lutealPhaseLength
    phase = derivePhase(cycleDayNumber, periodLength, ovulationDayEstimate)

    if (hasEnoughHistory) {
      const minLen = Math.min(...recentCycleLengths)
      const maxLen = Math.max(...recentCycleLengths)
      const lastStartDate = parseISO(lastPeriodStart)
      nextPeriod = {
        earliest: formatISO(addDays(lastStartDate, minLen), { representation: 'date' }),
        expected: formatISO(addDays(lastStartDate, averageCycleLength), { representation: 'date' }),
        latest: formatISO(addDays(lastStartDate, maxLen), { representation: 'date' }),
      }
    }
  }

  return {
    periodStartDates,
    cycleLengths: allCycleLengths,
    averageCycleLength,
    lutealPhaseLength,
    periodLength,
    isIrregular,
    hasEnoughHistory,
    lastPeriodStart,
    cycleDayNumber,
    phase,
    ovulationDayEstimate,
    nextPeriod,
  }
}

function computeLoggedPeriodLengths(entries: DayEntry[], periodStartDates: string[]): number[] {
  const periodDateSet = new Set(entries.filter((e) => e.isPeriodDay).map((e) => e.date))
  const lengths: number[] = []
  for (const start of periodStartDates) {
    let len = 0
    let cursor = parseISO(start)
    while (periodDateSet.has(formatISO(cursor, { representation: 'date' }))) {
      len++
      cursor = addDays(cursor, 1)
    }
    if (len > 0) lengths.push(len)
  }
  return lengths
}

function derivePhase(cycleDayNumber: number, periodLength: number, ovulationDay: number): Phase {
  if (cycleDayNumber < 1) return 'unknown'
  if (cycleDayNumber <= periodLength) return 'menstrual'

  const fertileStart = ovulationDay - 5
  const fertileEnd = ovulationDay + 1

  if (cycleDayNumber < fertileStart) return 'follicular'
  if (cycleDayNumber === ovulationDay) return 'ovulation'
  if (cycleDayNumber <= fertileEnd) return 'fertile'
  return 'luteal'
}

export const PHASE_COPY: Record<Phase, { label: string; blurb: string }> = {
  menstrual: {
    label: 'period',
    blurb: 'hormones are at their lowest — rest, warmth, and gentleness are the move.',
  },
  follicular: {
    label: 'follicular',
    blurb: 'energy is usually building back up. a good window for starting things.',
  },
  fertile: {
    label: 'fertile window',
    blurb: 'getting close to ovulation — energy and mood are often at their best.',
  },
  ovulation: {
    label: 'ovulation',
    blurb: 'estimated peak fertility day — this is just an estimate, not a guarantee.',
  },
  luteal: {
    label: 'luteal',
    blurb: 'post-ovulation — energy can dip and PMS symptoms may show up here.',
  },
  unknown: {
    label: 'not sure yet',
    blurb: 'log your next period start date to get phase info.',
  },
}
