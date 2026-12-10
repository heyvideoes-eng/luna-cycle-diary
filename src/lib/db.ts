import Dexie, { type Table } from 'dexie'
import { DEFAULT_SETTINGS, type DayEntry, type UserSettings } from './types'

class LunaDB extends Dexie {
  entries!: Table<DayEntry, string>
  settings!: Table<UserSettings, string>

  constructor() {
    super('luna-cycle-diary')
    this.version(1).stores({
      entries: 'date',
      settings: 'id',
    })
  }
}

export const db = new LunaDB()

export async function getSettings(): Promise<UserSettings> {
  const existing = await db.settings.get('settings')
  return existing ?? DEFAULT_SETTINGS
}

/** Writes the default settings row once, if it doesn't exist yet. Call at app bootstrap, never inside a liveQuery. */
export async function ensureSettingsInitialized(): Promise<void> {
  const existing = await db.settings.get('settings')
  if (!existing) await db.settings.put(DEFAULT_SETTINGS)
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  await db.settings.put(settings)
}

export async function upsertEntry(entry: DayEntry): Promise<void> {
  await db.entries.put(entry)
}

export async function deleteEntry(date: string): Promise<void> {
  await db.entries.delete(date)
}

export async function getAllEntries(): Promise<DayEntry[]> {
  return db.entries.toArray()
}

export async function exportAllData(): Promise<string> {
  const [entries, settings] = await Promise.all([db.entries.toArray(), db.settings.toArray()])
  return JSON.stringify({ entries, settings, exportedAt: new Date().toISOString() }, null, 2)
}

export async function importAllData(json: string): Promise<void> {
  const parsed = JSON.parse(json) as { entries: DayEntry[]; settings: UserSettings[] }
  await db.transaction('rw', db.entries, db.settings, async () => {
    await db.entries.clear()
    await db.settings.clear()
    if (parsed.entries?.length) await db.entries.bulkPut(parsed.entries)
    if (parsed.settings?.length) await db.settings.bulkPut(parsed.settings)
  })
}

export async function resetAllData(): Promise<void> {
  await db.transaction('rw', db.entries, db.settings, async () => {
    await db.entries.clear()
    await db.settings.clear()
  })
}
