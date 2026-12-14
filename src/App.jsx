import React, { Suspense } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, EyeOff, FolderOpen, Settings } from 'lucide-react'
import Background from './components/Background.jsx'
import Clock from './components/Clock.jsx'
import SearchBar from './components/SearchBar.jsx'
import ShortcutsGrid from './components/ShortcutsGrid.jsx'
import AIDock from './components/AIDock.jsx'
import SettingsDrawer from './components/SettingsDrawer.jsx'
import TodoWidget from './components/TodoWidget.jsx'
import BookmarksWidget from './components/BookmarksWidget.jsx'
import QuickAppsMenu from './components/QuickAppsMenu.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { DEFAULT_GRADIENT } from './constants/background.js'

const FileViewerModal = React.lazy(() => import('./components/FileViewerModal.jsx'))

const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/
const DEFAULT_ACCENT = '#3b82f6'
const DEFAULT_GLASS_PERCENT = 10
const DEFAULT_THEME = 'dark'

/** Accent names from earlier versions, kept so old saved settings still work. */
const LEGACY_ACCENTS = {
  indigo: '#6366f1',
  blue: '#3b82f6',
  emerald: '#10b981',
  rose: '#f43f5e',
  amber: '#f59e0b',
  sky: '#0ea5e9',
}

/** Returns a valid hex color for any stored accent value. */
function toSafeAccent(value) {
  if (typeof value === 'string' && HEX_PATTERN.test(value)) return value.toLowerCase()
  if (typeof value === 'string' && LEGACY_ACCENTS[value]) return LEGACY_ACCENTS[value]
  return DEFAULT_ACCENT
}

/**
 * Returns the glass opacity as a whole percent from 0 to 100.
 * Older builds stored a fraction (0.05 to 0.3), so small values are scaled up.
 */
function toGlassPercent(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return DEFAULT_GLASS_PERCENT

  const percent = number > 0 && number <= 1 ? number * 100 : number
  return Math.round(Math.min(100, Math.max(0, percent)))
}

/** Only 'light' and 'dark' are valid stored themes. */
function toSafeTheme(value) {
  return value === 'light' ? 'light' : DEFAULT_THEME
}

/** True when the keyboard event comes from a field the user is typing in. */
function isTypingTarget(target) {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true

  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/**
 * HomeTab — a minimal, customizable new tab page.
 *
 * Layout: Background (z-0) → Clock + SearchBar + ShortcutsGrid (centered
 * column) → gear button (top-right) → Zen toggle (bottom-left) → AIDock FAB
 * (fixed bottom-right) → settings drawer (z-50, slides in from the right).
 */
export function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isTodoOpen, setIsTodoOpen] = useState(false)
  const [isBookmarksOpen, setIsBookmarksOpen] = useState(false)
  const [isQuickAppsOpen, setIsQuickAppsOpen] = useState(false)
  const [isFileViewerOpen, setIsFileViewerOpen] = useState(false)
  const [backgroundImage, setBackgroundImage] = useLocalStorage('backgroundImage', '')
  const [backgroundImageError, setBackgroundImageError] = useState(false)
  const [backgroundGradient, setBackgroundGradient] = useLocalStorage(
    'backgroundGradient',
    DEFAULT_GRADIENT,
  )
  const [clockFormat, setClockFormat] = useLocalStorage('clockFormat', '24h')
  const [clockStyle, setClockStyle] = useLocalStorage('clockStyle', 'digital')
  const [showSeconds, setShowSeconds] = useLocalStorage('showSeconds', false)
  const [showShortcuts, setShowShortcuts] = useLocalStorage('showShortcuts', true)
  const [showAiDock, setShowAiDock] = useLocalStorage('showAiDock', true)
  const [showTodos, setShowTodos] = useLocalStorage('showTodos', true)
  const [showBookmarks, setShowBookmarks] = useLocalStorage('showBookmarks', true)
  const [accentColor, setAccentColor] = useLocalStorage('accentColor', DEFAULT_ACCENT)
  const [glassOpacity, setGlassOpacity] = useLocalStorage('glassOpacity', DEFAULT_GLASS_PERCENT)
  const [themeMode, setThemeMode] = useLocalStorage('themeMode', DEFAULT_THEME)
  const [isZenMode, setIsZenMode] = useLocalStorage('zenMode', false)
  const [wallpaperRevision, setWallpaperRevision] = useState(0)

  const searchInputRef = useRef(null)
  const [todoNotes, setTodoNotes] = useLocalStorage('todoNotes', [])
  const safeAccentColor = toSafeAccent(accentColor)
  const safeGlassPercent = toGlassPercent(glassOpacity)
  const safeThemeMode = toSafeTheme(themeMode)
  const isLightTheme = safeThemeMode === 'light'
  const zenMode = Boolean(isZenMode)
  // Anything but a stored `false` counts as visible, so a bad value cannot hide the widget.
  const showTodoWidget = showTodos !== false && !zenMode

  // The theme attribute on <html> drives every token in index.css.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', safeThemeMode)
  }, [safeThemeMode])

  // Global keys: "/" or Ctrl/Cmd+K focuses search, Escape closes open panels.
  // The listener only; it sets no state while it is added.
  useEffect(() => {
    const onKeyDown = (event) => {
      const hasDialogOpen = Boolean(document.querySelector('[role="dialog"]'))
      const key = event.key || ''

      const isSearchKey =
        key === '/' || ((event.metaKey || event.ctrlKey) && key.toLowerCase() === 'k')

      if (isSearchKey && !isTypingTarget(event.target) && !hasDialogOpen) {
        event.preventDefault()
        const focusSearch = () => {
          searchInputRef.current?.focus()
          searchInputRef.current?.select?.()
        }

        // The field is hidden in Zen mode, so leave Zen mode first.
        if (zenMode) {
          setIsZenMode(false)
          window.setTimeout(focusSearch, 60)
        } else {
          focusSearch()
        }
        return
      }

      if (key === 'Escape' && !hasDialogOpen) {
        setIsSettingsOpen(false)
        setIsTodoOpen(false)
        setIsBookmarksOpen(false)
        setIsQuickAppsOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [zenMode, setIsZenMode])

  const closeSettings = useCallback(() => setIsSettingsOpen(false), [])

  // Tells Background to reload the stored wallpaper after an upload or removal.
  const handleWallpaperChange = useCallback(() => {
    setWallpaperRevision((current) => current + 1)
  }, [])

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden bg-[var(--md-surface)] text-[var(--md-on-surface)] font-light"
      style={{
        '--accent-primary': safeAccentColor,
        '--accent-hover': `color-mix(in srgb, ${safeAccentColor} 82%, black)`,
        // Darken the accent on a light surface so the clock and accents stay readable.
        '--md-primary': isLightTheme
          ? `color-mix(in srgb, ${safeAccentColor} 72%, black)`
          : safeAccentColor,
        // The CSS surface blends this as a fraction, so it gets percent / 100.
        '--glass-opacity': safeGlassPercent / 100,
      }}
    >
      <Background
        image={backgroundImage}
        gradient={backgroundGradient}
        onImageLoad={() => setBackgroundImageError(false)}
        onImageError={() => setBackgroundImageError(true)}
        revision={wallpaperRevision}
      />

      <button
        type="button"
        onClick={() => {
          setIsTodoOpen(false)
          setIsBookmarksOpen(false)
          setIsQuickAppsOpen(false)
          setIsSettingsOpen(true)
        }}
        aria-label="Open settings"
        aria-expanded={isSettingsOpen}
        className="fixed right-6 top-6 z-30 flex h-11 w-11 items-center justify-center rounded-2xl border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container)_85%,transparent)] shadow-2xl text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[var(--md-surface-container-high)] hover:text-[var(--md-on-surface)]"
      >
        <Settings className="h-5 w-5" strokeWidth={1.5} />
      </button>

      <div className="fixed bottom-6 left-6 z-40 flex items-center gap-3">
        {!zenMode && (
          <button
            type="button"
            onClick={() => setIsFileViewerOpen(true)}
            aria-label="Open file viewer"
            title="File viewer"
            className="flex items-center justify-center rounded-full bg-[var(--md-primary-container)] p-3.5 text-[var(--md-on-primary-container)] shadow-lg transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
          >
            <FolderOpen className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={() => setIsZenMode((current) => !current)}
          aria-label={zenMode ? 'Leave Zen mode' : 'Enter Zen mode'}
          aria-pressed={zenMode}
          title={zenMode ? 'Leave Zen mode' : 'Zen mode'}
          className="flex items-center justify-center rounded-full bg-[var(--md-primary-container)] p-3.5 text-[var(--md-on-primary-container)] shadow-lg transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
        >
          {zenMode ? (
            <EyeOff className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Eye className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      <main className="relative z-10 flex min-h-screen w-full items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          className="mx-auto flex w-full max-w-2xl flex-col items-center"
        >
          <Clock format={clockFormat} style={clockStyle} showSeconds={showSeconds} />

          <AnimatePresence initial={false}>
            {!zenMode && (
              <motion.div
                key="search-bar"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="w-full"
              >
                <SearchBar inputRef={searchInputRef} />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {showShortcuts && !zenMode && (
              <motion.div
                key="shortcuts-grid"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="w-full"
              >
                <ShortcutsGrid />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>

      {showAiDock && !zenMode && <AIDock />}

      <TodoWidget
        visible={showTodoWidget}
        isOpen={isTodoOpen}
        glassOpacity={safeGlassPercent}
        onOpen={() => {
          setIsSettingsOpen(false)
          setIsBookmarksOpen(false)
          setIsQuickAppsOpen(false)
          setIsTodoOpen(true)
        }}
        onClose={() => setIsTodoOpen(false)}
      />

      <BookmarksWidget
        visible={showBookmarks && !zenMode}
        isOpen={isBookmarksOpen}
        glassOpacity={safeGlassPercent}
        onOpen={() => {
          setIsSettingsOpen(false)
          setIsTodoOpen(false)
          setIsQuickAppsOpen(false)
          setIsBookmarksOpen(true)
        }}
        onClose={() => setIsBookmarksOpen(false)}
      />

      <QuickAppsMenu
        visible={!zenMode}
        isOpen={isQuickAppsOpen && !zenMode}
        onOpenChange={(open) => {
          setIsQuickAppsOpen(open)
          if (open) {
            setIsSettingsOpen(false)
            setIsTodoOpen(false)
            setIsBookmarksOpen(false)
          }
        }}
      />

      <SettingsDrawer
        isOpen={isSettingsOpen}
        onClose={closeSettings}
        onOpenChange={(open) => {
          setIsSettingsOpen(open)
          if (open) {
            setIsTodoOpen(false)
            setIsBookmarksOpen(false)
            setIsQuickAppsOpen(false)
          }
        }}
        onWallpaperChange={handleWallpaperChange}
        backgroundImage={backgroundImage}
        onBackgroundImageChange={setBackgroundImage}
        backgroundImageError={backgroundImageError}
        onBackgroundImageErrorDismiss={() => setBackgroundImageError(false)}
        backgroundGradient={backgroundGradient}
        onBackgroundGradientChange={setBackgroundGradient}
        format={clockFormat}
        onFormatChange={setClockFormat}
        clockStyle={clockStyle}
        onClockStyleChange={setClockStyle}
        showSeconds={Boolean(showSeconds)}
        onShowSecondsChange={setShowSeconds}
        showShortcuts={showShortcuts}
        onShowShortcutsChange={setShowShortcuts}
        showAiDock={showAiDock}
        onShowAiDockChange={setShowAiDock}
        accentColor={safeAccentColor}
        onAccentColorChange={setAccentColor}
        glassOpacity={safeGlassPercent}
        onGlassOpacityChange={setGlassOpacity}
        showTodos={showTodos}
        onShowTodosChange={setShowTodos}
        todoNotes={todoNotes}
        onTodoNotesChange={setTodoNotes}
        showBookmarks={showBookmarks}
        onShowBookmarksChange={setShowBookmarks}
        themeMode={safeThemeMode}
        onThemeModeChange={setThemeMode}
      />

      <Suspense fallback={null}>
        <FileViewerModal
          isOpen={isFileViewerOpen}
          onClose={() => setIsFileViewerOpen(false)}
        />
      </Suspense>
    </div>
  )
}

export default App
