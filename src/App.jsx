import { useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { Settings } from 'lucide-react'
import Background from './components/Background.jsx'
import Clock from './components/Clock.jsx'
import SearchBar from './components/SearchBar.jsx'
import ShortcutsGrid from './components/ShortcutsGrid.jsx'
import AIDock from './components/AIDock.jsx'
import SettingsDrawer from './components/SettingsDrawer.jsx'
import TodoWidget from './components/TodoWidget.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { DEFAULT_GRADIENT } from './constants/background.js'

/**
 * HomeTab — a minimal, customizable new tab page.
 *
 * Layout: Background (z-0) → Clock + SearchBar + ShortcutsGrid (centered
 * column) → gear button (top-right) → AIDock (fixed bottom) → settings
 * drawer (z-50, slides in from the right).
 */
export function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isTodoOpen, setIsTodoOpen] = useState(false)
  const [backgroundImage, setBackgroundImage] = useLocalStorage('backgroundImage', '')
  const [backgroundImageError, setBackgroundImageError] = useState(false)
  const [backgroundGradient, setBackgroundGradient] = useLocalStorage(
    'backgroundGradient',
    DEFAULT_GRADIENT,
  )
  const [clockFormat, setClockFormat] = useLocalStorage('clockFormat', '24h')
<<<<<<< Updated upstream
  const [clockStyle, setClockStyle] = useLocalStorage('clockStyle', 'digital')
  const [showShortcuts, setShowShortcuts] = useLocalStorage('showShortcuts', true)
  const [showAiDock, setShowAiDock] = useLocalStorage('showAiDock', true)
  const [showTodos, setShowTodos] = useLocalStorage('showTodos', false)
  const [accentColor, setAccentColor] = useLocalStorage('accentColor', 'indigo')
  const [glassOpacity, setGlassOpacity] = useLocalStorage('glassOpacity', 0.1)

  const accentOptions = ['indigo', 'emerald', 'rose', 'amber', 'sky']
  const safeAccentColor = accentOptions.includes(accentColor) ? accentColor : 'indigo'
  const parsedGlassOpacity = Number(glassOpacity)
  const safeGlassOpacity = Number.isFinite(parsedGlassOpacity)
    ? Math.min(0.3, Math.max(0.05, parsedGlassOpacity))
    : 0.1
=======
  const [todoNotes, setTodoNotes] = useLocalStorage('todoNotes', [])
>>>>>>> Stashed changes

  const closeSettings = useCallback(() => setIsSettingsOpen(false), [])

  return (
<<<<<<< Updated upstream
    <div
      className={`relative min-h-screen w-full overflow-hidden bg-gray-950 text-white font-light theme-${safeAccentColor}`}
      style={{ '--glass-opacity': safeGlassOpacity }}
    >
      <Background image={backgroundImage} gradient={backgroundGradient} />
=======
    <div className="relative min-h-screen w-full overflow-hidden bg-gray-950 text-white font-light">
      <Background
        image={backgroundImage}
        gradient={backgroundGradient}
        onImageLoad={() => setBackgroundImageError(false)}
        onImageError={() => setBackgroundImageError(true)}
      />
>>>>>>> Stashed changes

      <button
        type="button"
        onClick={() => {
          setIsTodoOpen(false)
          setIsSettingsOpen(true)
        }}
        aria-label="Open settings"
        aria-expanded={isSettingsOpen}
        className="fixed right-6 top-6 z-30 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 border border-white/10 shadow-2xl text-white/70 hover:text-white hover:bg-white/10 transition-colors duration-200"
      >
        <Settings className="h-5 w-5" strokeWidth={1.5} />
      </button>

      <main className="relative z-10 flex min-h-screen w-full items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          className="mx-auto flex w-full max-w-2xl flex-col items-center"
        >
          <Clock format={clockFormat} style={clockStyle} />
          <SearchBar />
          {showShortcuts && <ShortcutsGrid />}
        </motion.div>
      </main>

      {showAiDock && <AIDock />}

      <TodoWidget
        visible={showTodos}
        isOpen={isTodoOpen}
        onOpen={() => {
          setIsSettingsOpen(false)
          setIsTodoOpen(true)
        }}
        onClose={() => setIsTodoOpen(false)}
      />

      <SettingsDrawer
        isOpen={isSettingsOpen}
        onClose={closeSettings}
        onOpenChange={(open) => {
          setIsSettingsOpen(open)
          if (open) setIsTodoOpen(false)
        }}
        backgroundImage={backgroundImage}
        onBackgroundImageChange={setBackgroundImage}
        backgroundImageError={backgroundImageError}
        onBackgroundImageErrorDismiss={() => setBackgroundImageError(false)}
        backgroundGradient={backgroundGradient}
        onBackgroundGradientChange={setBackgroundGradient}
        format={clockFormat}
        onFormatChange={setClockFormat}
<<<<<<< Updated upstream
        clockStyle={clockStyle}
        onClockStyleChange={setClockStyle}
        showShortcuts={showShortcuts}
        onShowShortcutsChange={setShowShortcuts}
        showAiDock={showAiDock}
        onShowAiDockChange={setShowAiDock}
        accentColor={safeAccentColor}
        onAccentColorChange={setAccentColor}
        glassOpacity={safeGlassOpacity}
        onGlassOpacityChange={setGlassOpacity}
        showTodos={showTodos}
        onShowTodosChange={setShowTodos}
=======
        todoNotes={todoNotes}
        onTodoNotesChange={setTodoNotes}
>>>>>>> Stashed changes
      />
    </div>
  )
}

export default App
