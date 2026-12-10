import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { BottomNav } from './components/BottomNav'
import { Home } from './screens/Home'
import { LogEntry } from './screens/LogEntry'
import { CalendarView } from './screens/CalendarView'
import { Insights } from './screens/Insights'
import { Settings } from './screens/Settings'
import { Onboarding } from './screens/Onboarding'
import { PinLock } from './screens/PinLock'
import { useSettings } from './lib/hooks'

function App() {
  const settings = useSettings()
  const location = useLocation()
  const [unlocked, setUnlocked] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode)
  }, [settings.darkMode])

  if (!settings) return null

  if (!settings.onboarded && location.pathname !== '/onboarding') {
    return <Onboarding />
  }

  if (settings.onboarded && settings.pinEnabled && settings.pin && !unlocked) {
    return <PinLock pinHash={settings.pin} onUnlock={() => setUnlocked(true)} />
  }

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/log" element={<LogEntry />} />
        <Route path="/log/:date" element={<LogEntry />} />
        <Route path="/calendar" element={<CalendarView />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/onboarding" element={<Onboarding />} />
      </Routes>
      <BottomNav />
    </>
  )
}

export default App
