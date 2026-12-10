export type Flow = 'spotting' | 'light' | 'medium' | 'heavy'

export interface DayEntry {
  /** ISO date string, yyyy-MM-dd — doubles as the primary key */
  date: string
  isPeriodDay: boolean
  flow: Flow | null
  symptoms: string[]
  mood: string | null
  note: string
}

export type ThemeName = 'chrome' | 'candy' | 'cyber'

export interface UserSettings {
  id: 'settings'
  name: string
  pinEnabled: boolean
  pin: string | null
  avgCycleLengthOverride: number | null
  lutealPhaseLengthOverride: number | null
  periodLengthOverride: number | null
  irregularThresholdMin: number
  irregularThresholdMax: number
  theme: ThemeName
  darkMode: boolean
  notificationsEnabled: boolean
  affectionateNotes: string[]
  onboarded: boolean
}

export const DEFAULT_SETTINGS: UserSettings = {
  id: 'settings',
  name: 'Vanshika',
  pinEnabled: true,
  pin: null,
  avgCycleLengthOverride: null,
  lutealPhaseLengthOverride: null,
  periodLengthOverride: null,
  irregularThresholdMin: 21,
  irregularThresholdMax: 35,
  theme: 'chrome',
  darkMode: false,
  notificationsEnabled: true,
  onboarded: false,
  affectionateNotes: [
    "rest today if you need to — i've got you ✦",
    'drink some water, cutie. you are doing great',
    'proud of you for just existing today 💗',
    'low energy days are allowed. be gentle with yourself',
  ],
}

export type Phase = 'menstrual' | 'follicular' | 'fertile' | 'ovulation' | 'luteal' | 'unknown'
