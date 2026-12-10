import { useRef, useState } from 'react'
import { JellyCard } from '../components/JellyCard'
import { ChromeButton } from '../components/ChromeButton'
import { exportAllData, importAllData, resetAllData, saveSettings } from '../lib/db'
import { useSettings } from '../lib/hooks'
import { hashPin } from '../lib/pin'
import type { UserSettings } from '../lib/types'

export function Settings() {
  const settings = useSettings()
  const [newPin, setNewPin] = useState('')
  const [newNote, setNewNote] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function patch(partial: Partial<UserSettings>) {
    await saveSettings({ ...settings, ...partial })
  }

  async function handleExport() {
    const json = await exportAllData()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `luna-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleImport(file: File) {
    const text = await file.text()
    await importAllData(text)
  }

  return (
    <div className="relative min-h-screen pb-28">
      <header className="px-6 pt-10 text-center">
        <h1 className="font-display text-xl font-bold">settings ✦</h1>
      </header>

      <main className="mx-auto flex max-w-md flex-col gap-5 px-5 pt-4">
        <JellyCard tint="lilac">
          <label className="font-display text-sm font-semibold">your name</label>
          <input
            value={settings.name}
            onChange={(e) => patch({ name: e.target.value })}
            className="mt-2 w-full rounded-full border border-white/70 bg-white/60 px-4 py-2 outline-none focus:ring-2 focus:ring-cyberpurple"
          />

          <label className="mt-4 flex items-center justify-between font-display text-sm font-semibold">
            dark mode
            <input
              type="checkbox"
              className="h-5 w-5 accent-cyberpurple"
              checked={settings.darkMode}
              onChange={(e) => {
                patch({ darkMode: e.target.checked })
                document.documentElement.classList.toggle('dark', e.target.checked)
              }}
            />
          </label>

          <label className="mt-3 flex items-center justify-between font-display text-sm font-semibold">
            reminders
            <input
              type="checkbox"
              className="h-5 w-5 accent-cyberpurple"
              checked={settings.notificationsEnabled}
              onChange={(e) => patch({ notificationsEnabled: e.target.checked })}
            />
          </label>
        </JellyCard>

        <JellyCard tint="pink">
          <label className="flex items-center justify-between font-display text-sm font-semibold">
            pin lock
            <input
              type="checkbox"
              className="h-5 w-5 accent-hotpink"
              checked={settings.pinEnabled}
              onChange={(e) => patch({ pinEnabled: e.target.checked, pin: e.target.checked ? settings.pin : null })}
            />
          </label>
          {settings.pinEnabled && (
            <div className="mt-3 flex gap-2">
              <input
                inputMode="numeric"
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                placeholder="new pin"
                className="flex-1 rounded-full border border-white/70 bg-white/60 px-4 py-2 text-center font-pixel text-lg outline-none focus:ring-2 focus:ring-cyberpurple"
              />
              <ChromeButton
                variant="chrome"
                disabled={newPin.length < 4}
                onClick={async () => {
                  await patch({ pin: await hashPin(newPin) })
                  setNewPin('')
                }}
              >
                set
              </ChromeButton>
            </div>
          )}
        </JellyCard>

        <JellyCard tint="blue">
          <p className="font-display text-sm font-semibold">cycle overrides</p>
          <p className="mt-1 text-xs text-ink/60 dark:text-white/70">leave blank to let luna calculate these from your logs.</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <NumberField
              label="avg cycle length"
              value={settings.avgCycleLengthOverride}
              onChange={(v) => patch({ avgCycleLengthOverride: v })}
            />
            <NumberField
              label="luteal phase"
              value={settings.lutealPhaseLengthOverride}
              onChange={(v) => patch({ lutealPhaseLengthOverride: v })}
            />
            <NumberField
              label="period length"
              value={settings.periodLengthOverride}
              onChange={(v) => patch({ periodLengthOverride: v })}
            />
          </div>
          <p className="mt-4 text-xs font-semibold">irregular cycle range</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <NumberField
              label="min days"
              value={settings.irregularThresholdMin}
              onChange={(v) => v && patch({ irregularThresholdMin: v })}
            />
            <NumberField
              label="max days"
              value={settings.irregularThresholdMax}
              onChange={(v) => v && patch({ irregularThresholdMax: v })}
            />
          </div>
        </JellyCard>

        <JellyCard tint="mint">
          <p className="font-display text-sm font-semibold">gentle reminders (editable)</p>
          <ul className="mt-2 flex flex-col gap-2">
            {settings.affectionateNotes.map((n, i) => (
              <li key={i} className="flex items-center gap-2 rounded-xl bg-white/50 px-3 py-2 text-xs">
                <span className="flex-1">{n}</span>
                <button
                  onClick={() =>
                    patch({ affectionateNotes: settings.affectionateNotes.filter((_, idx) => idx !== i) })
                  }
                  className="text-ink/40"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2">
            <input
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="add your own..."
              className="flex-1 rounded-full border border-white/70 bg-white/60 px-4 py-2 text-xs outline-none focus:ring-2 focus:ring-cyberpurple"
            />
            <ChromeButton
              variant="chrome"
              disabled={!newNote.trim()}
              onClick={() => {
                patch({ affectionateNotes: [...settings.affectionateNotes, newNote.trim()] })
                setNewNote('')
              }}
            >
              add
            </ChromeButton>
          </div>
        </JellyCard>

        <JellyCard tint="lilac">
          <p className="font-display text-sm font-semibold">your data</p>
          <p className="mt-1 text-xs text-ink/60 dark:text-white/70">
            everything stays on this device. export a backup any time, or reset if you want a fresh start.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <ChromeButton variant="chrome" onClick={handleExport}>
              export backup
            </ChromeButton>
            <ChromeButton variant="chrome" onClick={() => fileInputRef.current?.click()}>
              import backup
            </ChromeButton>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleImport(e.target.files[0])}
            />
          </div>
          <div className="mt-4">
            {!confirmReset ? (
              <button onClick={() => setConfirmReset(true)} className="text-xs text-ink/50 underline">
                reset all data
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-ink/70">delete everything? this can't be undone.</span>
                <ChromeButton variant="chrome" onClick={() => setConfirmReset(false)}>
                  cancel
                </ChromeButton>
                <ChromeButton onClick={() => resetAllData()}>yes, reset</ChromeButton>
              </div>
            )}
          </div>
        </JellyCard>
      </main>
    </div>
  )
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number | null
  onChange: (v: number | null) => void
}) {
  return (
    <label className="block">
      <span className="text-xs text-ink/60 dark:text-white/70">{label}</span>
      <input
        type="number"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
        className="mt-1 w-full rounded-full border border-white/70 bg-white/60 px-3 py-1.5 text-center outline-none focus:ring-2 focus:ring-cyberpurple"
      />
    </label>
  )
}
