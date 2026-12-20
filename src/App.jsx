import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bookmark,
  Eye,
  EyeOff,
  FolderOpen,
  LayoutGrid,
  ListTodo,
  Settings,
  Timer,
  X,
} from 'lucide-react'
import Background from './components/Background.jsx'
import Clock from './components/Clock.jsx'
import SearchBar from './components/SearchBar.jsx'
import ShortcutsGrid from './components/ShortcutsGrid.jsx'
import AIDock from './components/AIDock.jsx'
import SettingsDrawer from './components/SettingsDrawer.jsx'
import TodoWidget from './components/TodoWidget.jsx'
import BookmarksWidget from './components/BookmarksWidget.jsx'
import QuickAppsMenu from './components/QuickAppsMenu.jsx'
import FocusToolsPopover from './components/FocusToolsPopover.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { DEFAULT_SHADER } from './constants/background.js'
import { sanitizeLinkUrl } from './utils/links.js'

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

/** Reads `?previewUrl=` from the page address and returns a safe http(s) URL, or ''. */
function readInitialPreviewUrl() {
  const params = new URLSearchParams(window.location.search)
  const raw = params.get('previewUrl')
  const safe = sanitizeLinkUrl(raw)
  if (!safe || !/^https?:\/\//i.test(safe)) return ''
  return safe
}

/**
 * Returns the glass opacity as a whole percent from 0 to 100.
 * Older builds stored a fraction (0.05 to 0.3), so small values are scaled up.
 */
function toGlassPercent(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return DEFAULT_GLASS_PERCENT

  // Slider values are whole percents, so only a value below 1 is a legacy fraction.
  const percent = number > 0 && number < 1 ? number * 100 : number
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
 * True when the drag carries files from the OS or the file manager.
 * A drag of a clock widget or selected text has other types, so it is ignored.
 */
function isFileDrag(event) {
  return Boolean(event.dataTransfer?.types?.includes?.('Files'))
}

/**
 * HomeTab — a minimal, customizable new tab page.
 *
 * Deterministic 3-zone layout:
 * - Top HUD: To-Do (left), Quick Apps / Bookmarks / Settings (right).
 * - Center Hero: Clock, SearchBar and ShortcutsGrid with fixed gap-5.
 * - Bottom HUD: File viewer, Focus tools, Zen (left), AI dock (right).
 *
 * A file dropped anywhere on the window opens the file viewer with that file.
 */
export function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isTodoOpen, setIsTodoOpen] = useState(false)
  const [isBookmarksOpen, setIsBookmarksOpen] = useState(false)
  const [isQuickAppsOpen, setIsQuickAppsOpen] = useState(false)
  const [isFocusToolsOpen, setIsFocusToolsOpen] = useState(false)
  const [isFileViewerOpen, setIsFileViewerOpen] = useState(
    () => readInitialPreviewUrl() !== '',
  )
  const [viewerFile, setViewerFile] = useState(null)
  const [viewerUrl, setViewerUrl] = useState(readInitialPreviewUrl)
  const [isFileDragging, setIsFileDragging] = useState(false)
  const [backgroundImage, setBackgroundImage] = useLocalStorage('backgroundImage', '')
  const [backgroundImageError, setBackgroundImageError] = useState(false)
  const [animatedBg, setAnimatedBg] = useLocalStorage('animatedBg', DEFAULT_SHADER)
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
  const safeAccentColor = toSafeAccent(accentColor)
  const safeGlassPercent = toGlassPercent(glassOpacity)
  const safeThemeMode = toSafeTheme(themeMode)
  const isLightTheme = safeThemeMode === 'light'
  const zenMode = Boolean(isZenMode)
  // Anything but a stored `false` counts as visible, so a bad value cannot hide the widget.
  const showTodoWidget = showTodos !== false && !zenMode

  // The theme, accent and glass opacity live on <html>. The --surface-glass
  // tokens in index.css resolve on :root, so --glass-opacity must be set there
  // too; an inline value on a child would never reach those tokens.
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', safeThemeMode)
    root.style.setProperty('--accent-primary', safeAccentColor)
    root.style.setProperty('--glass-opacity', String(safeGlassPercent / 100))
  }, [safeThemeMode, safeAccentColor, safeGlassPercent])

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
        setIsFocusToolsOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [zenMode, setIsZenMode])

  // Drop a file on any part of the window to open it in the file viewer.
  // Only file drags get the overlay, so a widget drag is never affected.
  useEffect(() => {
    const onDragOver = (event) => {
      if (!isFileDrag(event)) return
      // A browser ignores the drop without this call.
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
      setIsFileDragging(true)
    }

    const onDragLeave = (event) => {
      if (!isFileDrag(event)) return
      // Ignore leaves into a child element; only a window leave clears the overlay.
      if (event.relatedTarget) return
      setIsFileDragging(false)
    }

    const onDrop = (event) => {
      if (!isFileDrag(event)) return
      setIsFileDragging(false)
      // The viewer handles its own drops; it calls preventDefault first.
      if (event.defaultPrevented) return
      event.preventDefault()

      const droppedFile = event.dataTransfer?.files?.[0]
      if (!droppedFile) return

      setViewerFile(droppedFile)
      setIsFileViewerOpen(true)
    }

    const onDragEnd = () => setIsFileDragging(false)

    window.addEventListener('dragover', onDragOver)
    window.addEventListener('dragleave', onDragLeave)
    window.addEventListener('drop', onDrop)
    window.addEventListener('dragend', onDragEnd)
    window.addEventListener('blur', onDragEnd)

    return () => {
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('dragleave', onDragLeave)
      window.removeEventListener('drop', onDrop)
      window.removeEventListener('dragend', onDragEnd)
      window.removeEventListener('blur', onDragEnd)
    }
  }, [])

  const closeSettings = useCallback(() => setIsSettingsOpen(false), [])

  const closeFileViewer = useCallback(() => {
    setIsFileViewerOpen(false)
    // The file or link was handed to the viewer once, so a later open starts empty.
    setViewerFile(null)
    setViewerUrl('')
  }, [])

  // Tells Background to reload the stored wallpaper after an upload or removal.
  const handleWallpaperChange = useCallback(() => {
    setWallpaperRevision((current) => current + 1)
  }, [])

  // Only one floating panel stays open at a time.
  const openSettings = () => {
    setIsTodoOpen(false)
    setIsBookmarksOpen(false)
    setIsQuickAppsOpen(false)
    setIsFocusToolsOpen(false)
    setIsSettingsOpen(true)
  }

  const toggleTodo = () => {
    if (isTodoOpen) {
      setIsTodoOpen(false)
      return
    }
    setIsSettingsOpen(false)
    setIsBookmarksOpen(false)
    setIsQuickAppsOpen(false)
    setIsFocusToolsOpen(false)
    setIsTodoOpen(true)
  }

  const toggleBookmarks = () => {
    if (isBookmarksOpen) {
      setIsBookmarksOpen(false)
      return
    }
    setIsSettingsOpen(false)
    setIsTodoOpen(false)
    setIsQuickAppsOpen(false)
    setIsFocusToolsOpen(false)
    setIsBookmarksOpen(true)
  }

  const changeQuickApps = (open) => {
    setIsQuickAppsOpen(open)
    if (open) {
      setIsSettingsOpen(false)
      setIsTodoOpen(false)
      setIsBookmarksOpen(false)
      setIsFocusToolsOpen(false)
    }
  }

  const toggleFocusTools = () => {
    setIsSettingsOpen(false)
    setIsTodoOpen(false)
    setIsBookmarksOpen(false)
    setIsQuickAppsOpen(false)
    setIsFocusToolsOpen((current) => !current)
  }

  const iconButtonClass =
    'ui-icon-btn text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]'

  return (
    <div
      className="relative flex min-h-screen w-full select-none flex-col justify-between overflow-hidden bg-[var(--md-surface)] p-6 font-light text-[var(--md-on-surface)]"
      style={{
        '--accent-primary': safeAccentColor,
        '--accent-hover': `color-mix(in srgb, ${safeAccentColor} 82%, black)`,
        // Darken the accent on a light surface so the clock and accents stay readable.
        '--md-primary': isLightTheme
          ? `color-mix(in srgb, ${safeAccentColor} 72%, black)`
          : safeAccentColor,
      }}
    >
      <Background
        image={backgroundImage}
        animatedBg={animatedBg}
        accentColor={safeAccentColor}
        onImageLoad={() => setBackgroundImageError(false)}
        onImageError={() => setBackgroundImageError(true)}
        revision={wallpaperRevision}
      />

      {/* Top HUD */}
      <header className="relative z-20 flex h-10 items-center justify-between">
        <div className="flex items-center gap-2.5">
          {showTodoWidget && (
            <button
              type="button"
              onClick={toggleTodo}
              aria-label={isTodoOpen ? 'Close To-Do list' : 'Open To-Do list'}
              aria-expanded={isTodoOpen}
              className={iconButtonClass}
            >
              {isTodoOpen ? (
                <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <ListTodo className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {!zenMode && (
            <button
              type="button"
              onClick={() => changeQuickApps(!isQuickAppsOpen)}
              aria-label={isQuickAppsOpen ? 'Close quick apps' : 'Open quick apps'}
              aria-expanded={isQuickAppsOpen}
              aria-haspopup="menu"
              className={iconButtonClass}
            >
              <LayoutGrid className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}

          {showBookmarks && !zenMode && (
            <button
              type="button"
              onClick={toggleBookmarks}
              aria-label={isBookmarksOpen ? 'Close bookmarks' : 'Open bookmarks'}
              aria-expanded={isBookmarksOpen}
              className={iconButtonClass}
            >
              <Bookmark className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={openSettings}
            aria-label="Open settings"
            aria-expanded={isSettingsOpen}
            className={iconButtonClass}
          >
            <Settings className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Center Hero */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-2xl flex-col items-center justify-center gap-5">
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
      </main>

      {/* Bottom HUD */}
      <footer className="relative z-20 flex h-10 items-center justify-between">
        <div className="flex items-center gap-2.5">
          {!zenMode && (
            <button
              type="button"
              onClick={() => {
                setIsFocusToolsOpen(false)
                setIsFileViewerOpen(true)
              }}
              aria-label="Open file viewer"
              title="File viewer"
              className={iconButtonClass}
            >
              <FolderOpen className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}

          {!zenMode && (
            <button
              type="button"
              onClick={toggleFocusTools}
              aria-label={isFocusToolsOpen ? 'Close focus tools' : 'Open focus tools'}
              aria-expanded={isFocusToolsOpen}
              title="Focus timer and scratchpad"
              className={iconButtonClass}
            >
              <Timer className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsZenMode((current) => !current)}
            aria-label={zenMode ? 'Leave Zen mode' : 'Enter Zen mode'}
            aria-pressed={zenMode}
            title={zenMode ? 'Leave Zen mode' : 'Zen mode'}
            className={iconButtonClass}
          >
            {zenMode ? (
              <EyeOff className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Eye className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Center slot: reserved. HomeTab has no music widget or media script. */}
        <div aria-hidden="true" className="h-10" />

        <div className="flex items-center justify-end">
          {showAiDock && !zenMode && <AIDock />}
        </div>
      </footer>

      <AnimatePresence>
        {isFileDragging && (
          <motion.div
            key="file-drop-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-8"
            aria-hidden="true"
          >
            <div className="ui-glass flex h-full w-full flex-col items-center justify-center gap-4 rounded-[32px] text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]">
                <FolderOpen className="h-8 w-8" strokeWidth={1.5} aria-hidden="true" />
              </div>
              <p className="text-lg font-medium">Drop file anywhere to preview</p>
              <p className="text-sm text-[var(--md-on-surface-variant)]">
                The file stays on your device
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <TodoWidget
        visible={showTodoWidget}
        isOpen={isTodoOpen}
        onClose={() => setIsTodoOpen(false)}
      />

      <BookmarksWidget
        visible={showBookmarks && !zenMode}
        isOpen={isBookmarksOpen}
        onClose={() => setIsBookmarksOpen(false)}
      />

      <FocusToolsPopover
        isOpen={isFocusToolsOpen && !zenMode}
        onOpenChange={(open) => {
          setIsFocusToolsOpen(open)
          if (open) {
            setIsSettingsOpen(false)
            setIsTodoOpen(false)
            setIsBookmarksOpen(false)
            setIsQuickAppsOpen(false)
          }
        }}
      />

      <QuickAppsMenu
        visible={!zenMode}
        isOpen={isQuickAppsOpen && !zenMode}
        onOpenChange={changeQuickApps}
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
            setIsFocusToolsOpen(false)
          }
        }}
        onWallpaperChange={handleWallpaperChange}
        backgroundImage={backgroundImage}
        onBackgroundImageChange={setBackgroundImage}
        backgroundImageError={backgroundImageError}
        onBackgroundImageErrorDismiss={() => setBackgroundImageError(false)}
        animatedBg={animatedBg}
        onAnimatedBgChange={setAnimatedBg}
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
        showBookmarks={showBookmarks}
        onShowBookmarksChange={setShowBookmarks}
        themeMode={safeThemeMode}
        onThemeModeChange={setThemeMode}
      />

      <Suspense fallback={null}>
        <FileViewerModal
          isOpen={isFileViewerOpen}
          onClose={closeFileViewer}
          initialFile={viewerFile}
          initialUrl={viewerUrl}
        />
      </Suspense>
    </div>
  )
}

export default App
