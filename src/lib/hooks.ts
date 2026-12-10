import { useLiveQuery } from 'dexie-react-hooks'
import { db, getSettings } from './db'
import { DEFAULT_SETTINGS } from './types'

export function useSettings() {
  return useLiveQuery(() => getSettings(), [], DEFAULT_SETTINGS)
}

export function useAllEntries() {
  return useLiveQuery(() => db.entries.toArray(), [], [])
}

export function useEntry(date: string | undefined) {
  return useLiveQuery(() => (date ? db.entries.get(date) : undefined), [date])
}
