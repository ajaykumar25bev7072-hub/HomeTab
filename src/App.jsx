import { useCallback, useState } from 'react'
import { Settings } from 'lucide-react'
import Background from './components/Background.jsx'
import Clock from './components/Clock.jsx'
import SettingsDrawer from './components/SettingsDrawer.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { DEFAULT_GRADIENT } from './constants/background.js'

/**
 * HomeTab — a minimal, customizable new tab page.
 *
 * Layout: Background (z-0) → Clock (centered) → gear button (top-right) →
 * settings drawer (z-50, slides in from the right).
 */
export function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [backgroundImage, setBackgroundImage] = useLocalStorage('backgroundImage', '')
  const [backgroundGradient, setBackgroundGradient] = useLocalStorage(
    'backgroundGradient',
    DEFAULT_GRADIENT,
  )
  const [clockFormat, setClockFormat] = useLocalStorage('clockFormat', '24h')

  const closeSettings = useCallback(() => setIsSettingsOpen(false), [])

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gray-950 text-white font-light">
      <Background image={backgroundImage} gradient={backgroundGradient} />

      <button
        type="button"
        onClick={() => setIsSettingsOpen(true)}
        aria-label="Open settings"
        aria-expanded={isSettingsOpen}
        className="fixed right-6 top-6 z-30 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 border border-white/10 shadow-2xl text-white/70 hover:text-white hover:bg-white/10 transition-colors duration-200"
      >
        <Settings className="h-5 w-5" strokeWidth={1.5} />
      </button>

      <main className="relative z-10 flex min-h-screen w-full items-center justify-center px-6">
        <Clock format={clockFormat} />
      </main>

      <SettingsDrawer
        isOpen={isSettingsOpen}
        onClose={closeSettings}
        backgroundImage={backgroundImage}
        onBackgroundImageChange={setBackgroundImage}
        backgroundGradient={backgroundGradient}
        onBackgroundGradientChange={setBackgroundGradient}
        format={clockFormat}
        onFormatChange={setClockFormat}
      />
    </div>
  )
}

export default App
