import { useCallback, useEffect, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  Clock as ClockIcon,
  Download,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  ListTodo,
  Moon,
  Palette,
  Pencil,
  Plus,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import LinkModal from './LinkModal.jsx'
import { BACKGROUND_PRESETS } from '../constants/background.js'
import { DEFAULT_AI_TOOLS, DEFAULT_SHORTCUTS } from '../constants/links.js'
import { getSetting, setSetting, useLocalStorage } from '../hooks/useLocalStorage.js'
import { resizeImageToBlob } from '../utils/imageProcessor.js'
import { deleteWallpaper, saveWallpaper } from '../utils/wallpaperDB.js'

const CARD =
  'rounded-[28px] border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container-high)_55%,transparent)] shadow-2xl'
const DIVIDER = 'my-4 border-t border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)]'
const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/

/** Five curated Material You accents, shown next to the hex picker. */
const ACCENT_SWATCHES = [
  { name: 'Ocean', value: '#3b82f6' },
  { name: 'Sage', value: '#10b981' },
  { name: 'Lavender', value: '#8b5cf6' },
  { name: 'Terracotta', value: '#f97316' },
  { name: 'Rose', value: '#ec4899' },
]

/** Every stored setting that a backup carries. */
const BACKUP_KEYS = [
  'shortcuts',
  'aiTools',
  'bookmarks',
  'todos',
  'themeMode',
  'accentColor',
  'glassOpacity',
  'clockFormat',
  'clockStyle',
  'showSeconds',
  'clockPosition',
  'zenMode',
  'showShortcuts',
  'showAiDock',
  'showTodos',
  'showBookmarks',
  'searchEngine',
  'backgroundGradient',
  'backgroundImage',
]

const BACKUP_FILE_NAME = 'hometab-backup.json'

/** Keeps the color input valid even if an older, non-hex value is stored. */
function toSafeHex(value) {
  return typeof value === 'string' && HEX_PATTERN.test(value) ? value.toLowerCase() : '#6366f1'
}

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="mb-5">
      <div className="mb-2 flex items-center gap-2">
        <Icon className="h-4 w-4 text-[var(--md-on-surface-variant)]" strokeWidth={1.5} />
        <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--md-on-surface-variant)]">
          {title}
        </h2>
      </div>

      <div className={`${CARD} p-6`}>{children}</div>

      {description && (
        <p className="mt-2 px-1 text-xs font-normal text-[var(--md-on-surface-variant)]">
          {description}
        </p>
      )}
    </section>
  )
}

/**
 * One labeled setting row with a toggle switch on the right.
 */
function ToggleRow({ title, caption, label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-normal text-[var(--md-on-surface)]">{title}</p>
        <p className="mt-0.5 text-xs font-normal text-[var(--md-on-surface-variant)]">{caption}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
          checked ? 'bg-[var(--md-primary)]' : 'bg-[var(--md-surface-container-high)]'
        }`}
      >
        <motion.span
          initial={false}
          animate={{ x: checked ? 26 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="block h-4 w-4 rounded-full bg-white shadow-lg"
        />
      </button>
    </div>
  )
}

/**
 * Animated sun/moon switch for the light and dark theme.
 * The track cross-fades, the knob slides, and the icon rotates and scales.
 */
function ThemeToggle({ isLight, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label="Toggle light or dark theme"
      title={isLight ? 'Light mode' : 'Dark mode'}
      onClick={() => onChange?.(isLight ? 'dark' : 'light')}
      className="relative inline-flex h-8 w-16 shrink-0 items-center rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] p-1 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/60"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-0 rounded-full transition-colors duration-300 ${
          isLight ? 'bg-[var(--md-primary-container)]' : 'bg-[var(--md-surface-container-high)]'
        }`}
      />

      <motion.span
        className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[var(--md-surface)] shadow-lg shadow-black/30"
        initial={false}
        animate={{ x: isLight ? 32 : 0 }}
        transition={{ type: 'spring', stiffness: 450, damping: 30 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isLight ? 'sun' : 'moon'}
            initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex items-center justify-center"
          >
            {isLight ? (
              <Sun className="h-3.5 w-3.5 text-[var(--md-on-primary-container)]" strokeWidth={2} />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[var(--md-primary)]" strokeWidth={2} />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  )
}

/**
 * Editable list of saved links: one row per item with edit and delete buttons,
 * and an add button that opens the Material You link modal.
 */
function LinkList({ items, emptyText, addLabel, onAdd, onEdit, onRemove }) {
  const list = Array.isArray(items) ? items : []

  return (
    <div>
      {list.length > 0 ? (
        <ul className="space-y-1">
          {list.map((item, index) => (
            <li
              key={`${item?.url ?? 'item'}-${index}`}
              className="flex items-center justify-between gap-2 rounded-full px-2 py-2 transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_6%,transparent)]"
            >
              <div className="min-w-0 flex-1 px-2">
                <p className="truncate text-sm font-normal text-[var(--md-on-surface)]">
                  {typeof item?.title === 'string' && item.title.trim() ? item.title : 'Untitled'}
                </p>
                <p className="truncate text-xs font-normal text-[var(--md-on-surface-variant)]">
                  {item?.url ?? ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onEdit(index)}
                aria-label={`Edit ${item?.title ?? 'item'}`}
                title="Edit"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_12%,transparent)] hover:text-[var(--md-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
              >
                <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onRemove(index)}
                aria-label={`Delete ${item?.title ?? 'item'}`}
                title="Delete"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-rose-500/20 hover:text-rose-400 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-2 text-sm font-normal text-[var(--md-on-surface-variant)]">{emptyText}</p>
      )}

      <button
        type="button"
        onClick={onAdd}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--md-primary-container)] px-4 py-3 text-sm font-medium text-[var(--md-on-primary-container)] transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
      >
        <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        {addLabel}
      </button>
    </div>
  )
}

/**
 * Slide-out settings panel.
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {() => void} [props.onWallpaperChange] - called after upload or removal
 * @param {string} props.backgroundImage
 * @param {(value: string) => void} props.onBackgroundImageChange
 * @param {string} props.backgroundGradient
 * @param {(value: string) => void} props.onBackgroundGradientChange
 * @param {'12h' | '24h'} props.format
 * @param {(value: '12h' | '24h') => void} props.onFormatChange
 * @param {'digital' | 'analog'} props.clockStyle
 * @param {(value: 'digital' | 'analog') => void} props.onClockStyleChange
 * @param {boolean} props.showSeconds
 * @param {(value: boolean) => void} props.onShowSecondsChange
 * @param {boolean} props.showShortcuts
 * @param {(value: boolean) => void} props.onShowShortcutsChange
 * @param {boolean} props.showAiDock
 * @param {(value: boolean) => void} props.onShowAiDockChange
 * @param {string} props.accentColor - hex value such as '#6366f1'
 * @param {(value: string) => void} props.onAccentColorChange
 * @param {number} props.glassOpacity - 0 to 100 percent
 * @param {(value: number) => void} props.onGlassOpacityChange
 * @param {boolean} props.showTodos
 * @param {(value: boolean) => void} props.onShowTodosChange
 * @param {boolean} props.showBookmarks
 * @param {(value: boolean) => void} props.onShowBookmarksChange
 * @param {'dark' | 'light'} props.themeMode
 * @param {(value: 'dark' | 'light') => void} props.onThemeModeChange
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {{ text: string, completed: boolean }[]} props.todoNotes
 * @param {(value: { text: string, completed: boolean }[]) => void} props.onTodoNotesChange
 */
export default function SettingsDrawer({
  isOpen,
  onClose,
  onOpenChange,
  onWallpaperChange,
  backgroundImage,
  onBackgroundImageChange,
  backgroundImageError,
  onBackgroundImageErrorDismiss,
  backgroundGradient,
  onBackgroundGradientChange,
  format = '24h',
  onFormatChange,
  clockStyle = 'digital',
  onClockStyleChange,
  showSeconds = false,
  onShowSecondsChange,
  showShortcuts = true,
  onShowShortcutsChange,
  showAiDock = true,
  onShowAiDockChange,
  accentColor = '#6366f1',
  onAccentColorChange,
  glassOpacity = 10,
  onGlassOpacityChange,
  showTodos = true,
  onShowTodosChange,
  todoNotes = [],
  onTodoNotesChange,
  showBookmarks = true,
  onShowBookmarksChange,
  themeMode = 'dark',
  onThemeModeChange,
}) {
  const [newTodoNote, setNewTodoNote] = useState('')
  const is24Hour = format === '24h'
  const isAnalog = clockStyle === 'analog'
  const isLightTheme = themeMode === 'light'
  const hasImage = typeof backgroundImage === 'string' && backgroundImage.trim().length > 0
  const todoItems = Array.isArray(todoNotes)
    ? todoNotes.filter(
        (todo) =>
          todo &&
          typeof todo.text === 'string' &&
          typeof todo.completed === 'boolean',
      )
    : []

  const addTodoNote = (event) => {
    event.preventDefault()
    const text = newTodoNote.trim()
    if (!text) return

    onTodoNotesChange?.([...todoItems, { text, completed: false }])
    setNewTodoNote('')
  }
  const safeAccentColor = toSafeHex(accentColor)
  const safeGlassPercent = Math.round(Math.min(100, Math.max(0, Number(glassOpacity) || 0)))

  // Same keys as the grid and the dock, so edits show up on the page at once.
  const [shortcuts, setShortcuts] = useLocalStorage('shortcuts', DEFAULT_SHORTCUTS)
  const [aiTools, setAiTools] = useLocalStorage('aiTools', DEFAULT_AI_TOOLS)

  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  // Backup and restore.
  const importInputRef = useRef(null)
  const [backupStatus, setBackupStatus] = useState('')

  // The link modal is shared by the Shortcuts and AI Tools lists.
  // `index` null means "add a new item".
  const [linkEditor, setLinkEditor] = useState(null)

  // Close on Escape for keyboard users. The link modal handles its own key.
  useEffect(() => {
    if (!isOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !linkEditor) onClose?.()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose, linkEditor])

  const handleDrop = useCallback(
    async (acceptedFiles) => {
      const file = acceptedFiles?.[0]
      if (!file) return

      setIsUploading(true)
      setUploadError('')

      try {
        const blob = await resizeImageToBlob(file)
        if (!blob) {
          setUploadError('That image could not be read. Try another file.')
          return
        }

        const saved = await saveWallpaper(blob)
        if (!saved) {
          setUploadError('The image could not be saved in this browser.')
          return
        }

        // The stored wallpaper wins over a typed URL.
        onBackgroundImageChange?.('')
        onWallpaperChange?.()
      } catch {
        setUploadError('The image could not be saved in this browser.')
      } finally {
        setIsUploading(false)
      }
    },
    [onBackgroundImageChange, onWallpaperChange],
  )

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: { 'image/*': [] },
    multiple: false,
    noClick: true,
    noKeyboard: true,
    onDrop: handleDrop,
  })

  const handleRemoveWallpaper = async () => {
    try {
      await deleteWallpaper()
    } catch {
      // Removal errors are ignored; the UI still returns to the fallback.
    }

    onBackgroundImageChange?.('')
    onWallpaperChange?.()
  }

  // Writes every stored setting into one JSON file and downloads it.
  const handleExportBackup = () => {
    const settings = {}

    BACKUP_KEYS.forEach((key) => {
      const value = getSetting(key, null)
      if (value !== null) settings[key] = value
    })

    const backup = {
      app: 'HomeTab',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
    }

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = BACKUP_FILE_NAME
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)

    setBackupStatus('Backup downloaded.')
  }

  // Reads a chosen JSON file, writes the known settings, then reloads the page.
  const handleImportBackup = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    try {
      const parsed = JSON.parse(await file.text())
      const settings = parsed?.settings ?? parsed

      if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
        setBackupStatus('That file is not a valid HomeTab backup.')
        return
      }

      const keys = BACKUP_KEYS.filter((key) =>
        Object.prototype.hasOwnProperty.call(settings, key),
      )

      if (keys.length === 0) {
        setBackupStatus('That file holds no HomeTab settings.')
        return
      }

      keys.forEach((key) => setSetting(key, settings[key]))
      setBackupStatus(`Restored ${keys.length} settings. Reloading…`)
      window.setTimeout(() => window.location.reload(), 400)
    } catch {
      setBackupStatus('That file could not be read as JSON.')
    }
  }

  const openAddLink = (list) => setLinkEditor({ list, index: null, title: '', url: '' })

  const openEditLink = (list, index, item) =>
    setLinkEditor({
      list,
      index,
      title: typeof item?.title === 'string' ? item.title : '',
      url: typeof item?.url === 'string' ? item.url : '',
    })

  const closeLinkEditor = () => setLinkEditor(null)

  // Save writes either a new row or the edited row, then closes the modal.
  const saveLink = (title, url) => {
    if (!linkEditor) return

    const updater = (current) => {
      const list = Array.isArray(current) ? current : []
      if (linkEditor.index === null) return [...list, { title, url }]

      return list.map((item, index) => (index === linkEditor.index ? { title, url } : item))
    }

    if (linkEditor.list === 'shortcuts') setShortcuts(updater)
    if (linkEditor.list === 'aiTools') setAiTools(updater)

    setLinkEditor(null)
  }

  const removeShortcut = (index) => {
    setShortcuts((current) =>
      (Array.isArray(current) ? current : []).filter((_, itemIndex) => itemIndex !== index),
    )
  }

  const removeAiTool = (index) => {
    setAiTools((current) =>
      (Array.isArray(current) ? current : []).filter((_, itemIndex) => itemIndex !== index),
    )
  }

  const safeShortcuts = Array.isArray(shortcuts) ? shortcuts : []
  const safeAiTools = Array.isArray(aiTools) ? aiTools : []

  return (
    <>
      {/* Click-away catcher. Plain translucent scrim — deliberately not blurred. */}
      <motion.div
        initial={false}
        animate={{ opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        onClick={() => {
          onClose?.()
          onOpenChange?.(false)
        }}
        className={`fixed inset-0 z-40 bg-black/40 ${isOpen ? '' : 'pointer-events-none'}`}
      />

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : '100%' }}
        transition={{ type: 'tween', ease: [0.16, 1, 0.3, 1], duration: 0.4 }}
        aria-hidden={!isOpen}
        aria-label="Settings"
        className="fixed right-0 top-0 z-50 h-full w-80 overflow-y-auto border-l border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container)_96%,transparent)] p-6 font-light text-[var(--md-on-surface)] backdrop-blur-xl"
      >
        <button
          type="button"
          onClick={() => {
            onClose?.()
            onOpenChange?.(false)
          }}
          aria-label="Close settings"
          className="absolute right-4 top-4 rounded-full p-2 text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] hover:text-[var(--md-on-surface)]"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>

        <header className="mb-8 pr-12">
          <h1 className="text-xl font-normal tracking-tight text-[var(--md-on-surface)]">Settings</h1>
          <p className="mt-1 text-xs font-normal text-[var(--md-on-surface-variant)]">
            Saved to this browser automatically.
          </p>
        </header>

        <Section
          icon={ImageIcon}
          title="Background"
          description="Upload an image, paste a direct URL, or use a preset color."
        >
          <div
            {...getRootProps()}
            onClick={() => open()}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') open()
            }}
            role="button"
            tabIndex={0}
            aria-label="Upload a wallpaper"
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[28px] border-2 border-dashed p-6 text-center transition-colors duration-200 ${
              isDragActive
                ? 'border-[var(--md-primary)] bg-[color-mix(in_srgb,var(--md-primary)_10%,transparent)]'
                : 'border-[color-mix(in_srgb,var(--md-on-surface)_20%,transparent)] hover:border-[var(--md-primary)]'
            }`}
          >
            <input {...getInputProps()} />
            <Upload
              className="h-5 w-5 text-[var(--md-on-surface-variant)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <p className="text-sm font-normal text-[var(--md-on-surface)]">
              {isUploading ? 'Saving image…' : isDragActive ? 'Drop the image here' : 'Drop an image here'}
            </p>
            <p className="text-xs font-normal text-[var(--md-on-surface-variant)]">
              or click to choose a file (max 1920×1080)
            </p>
          </div>

          {uploadError && <p className="mt-2 text-xs font-normal text-rose-400">{uploadError}</p>}

          <button
            type="button"
            onClick={handleRemoveWallpaper}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-[var(--md-primary)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_10%,transparent)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Remove Wallpaper
          </button>

          <div className={DIVIDER} />

          <label
            htmlFor="hometab-bg-url"
            className="text-xs font-normal text-[var(--md-on-surface-variant)]"
          >
            Image URL
          </label>
          <input
            id="hometab-bg-url"
            type="url"
            inputMode="url"
            spellCheck={false}
            autoComplete="off"
            value={backgroundImage}
            placeholder="https://images.unsplash.com/photo-..."
            onChange={(event) => {
              onBackgroundImageErrorDismiss?.()
              onBackgroundImageChange?.(event.target.value)
            }}
            className="mt-2 w-full rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[var(--md-surface-container-high)] px-4 py-2 text-sm font-normal text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)] transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
          />

          {backgroundImageError && (
            <p role="alert" className="mt-2 text-xs text-red-300">
              This image could not be loaded. Make sure the URL points directly to an image file.
            </p>
          )}

          {hasImage && (
            <button
              type="button"
              onClick={() => {
                onBackgroundImageErrorDismiss?.()
                onBackgroundImageChange?.('')
              }}
              className="mt-2 w-full rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] px-3 py-2 text-xs font-normal text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] hover:text-[var(--md-on-surface)]"
            >
              Remove image URL
            </button>
          )}

          <p className="mt-5 text-xs font-normal text-[var(--md-on-surface-variant)]">Preset colors</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {BACKGROUND_PRESETS.map((preset) => {
              const isActive = !hasImage && backgroundGradient === preset.gradient

              return (
                <button
                  key={preset.label}
                  type="button"
                  title={preset.label}
                  aria-pressed={isActive}
                  onClick={() => {
                    onBackgroundImageErrorDismiss?.()
                    onBackgroundGradientChange?.(preset.gradient)
                    onBackgroundImageChange?.('')
                  }}
                  className={`group flex flex-col items-center gap-2 rounded-[20px] border p-2 transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] ${
                    isActive
                      ? 'border-[var(--md-primary)]'
                      : 'border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)]'
                  }`}
                >
                  <span
                    className="h-8 w-full rounded-lg border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)]"
                    style={{ backgroundColor: preset.color }}
                  />
                  <span className="text-[10px] font-normal text-[var(--md-on-surface-variant)]">
                    {preset.label}
                  </span>
                </button>
              )
            })}
          </div>
        </Section>

        <Section
          icon={ClockIcon}
          title="Clock"
          description="Choose how the time is displayed."
        >
          <ToggleRow
            title="Analog style"
            caption={`Currently showing ${isAnalog ? 'analog' : 'digital'}`}
            label="Toggle analog clock style"
            checked={isAnalog}
            onChange={() => onClockStyleChange?.(isAnalog ? 'digital' : 'analog')}
          />

          <div className={DIVIDER} />

          <ToggleRow
            title="24-hour format"
            caption={`Currently showing ${is24Hour ? '24h' : '12h'}`}
            label="Toggle 24-hour format"
            checked={is24Hour}
            onChange={() => onFormatChange?.(is24Hour ? '12h' : '24h')}
          />

          <div className={DIVIDER} />

          <ToggleRow
            title="Show Seconds"
            caption={showSeconds ? 'Seconds pill is visible' : 'Seconds pill is hidden'}
            label="Toggle seconds display"
            checked={showSeconds}
            onChange={() => onShowSecondsChange?.(!showSeconds)}
          />
        </Section>

        <Section
          icon={Palette}
          title="Appearance"
          description="Pick any accent color. Glass surfaces follow your transparency setting."
        >
          <div className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="text-sm font-normal text-[var(--md-on-surface)]">Theme</p>
              <p className="mt-0.5 text-xs font-normal text-[var(--md-on-surface-variant)]">
                {isLightTheme ? 'Light mode is on' : 'Dark mode is on'}
              </p>
            </div>

            <ThemeToggle isLight={isLightTheme} onChange={onThemeModeChange} />
          </div>

          <div className="my-5 border-t border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)]" />

          <div>
            <p className="text-sm font-normal text-[var(--md-on-surface)]">Accent Color</p>
            <div className="mt-3 flex items-center gap-3">
              <input
                id="hometab-accent-color"
                type="color"
                value={safeAccentColor}
                aria-label="Accent color"
                onChange={(event) => onAccentColorChange?.(event.target.value)}
                className="h-10 w-10 shrink-0 cursor-pointer appearance-none rounded-full border-0 bg-transparent p-0 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)] [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0"
              />
              <label
                htmlFor="hometab-accent-color"
                className="font-mono text-xs uppercase tracking-wider text-[var(--md-on-surface-variant)]"
              >
                {safeAccentColor}
              </label>
            </div>

            <p className="mt-5 text-xs font-normal text-[var(--md-on-surface-variant)]">
              Material You palettes
            </p>
            <div
              role="group"
              aria-label="Material You accent palettes"
              className="mt-2 flex items-center gap-2"
            >
              {ACCENT_SWATCHES.map((swatch) => {
                const isActive = safeAccentColor === swatch.value

                return (
                  <button
                    key={swatch.value}
                    type="button"
                    onClick={() => onAccentColorChange?.(swatch.value)}
                    aria-label={`${swatch.name} accent`}
                    aria-pressed={isActive}
                    title={swatch.name}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-transform duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)] ${
                      isActive
                        ? 'border-[var(--md-on-surface)]'
                        : 'border-transparent'
                    }`}
                    style={{ backgroundColor: swatch.value }}
                  >
                    {isActive && (
                      <Check className="h-4 w-4 text-white" strokeWidth={3} aria-hidden="true" />
                    )}
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-xs font-normal text-[var(--md-on-surface-variant)]">
              Tap a palette chip, or pick any hex code with the round swatch.
            </p>
          </div>

          <div className="my-5 border-t border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)]" />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="glass-opacity" className="text-sm font-normal text-[var(--md-on-surface)]">
                Transparency
              </label>
              <span className="text-xs font-normal text-[var(--md-on-surface-variant)]">
                {safeGlassPercent}%
              </span>
            </div>
            <input
              id="glass-opacity"
              type="range"
              min="0"
              max="100"
              step="1"
              value={safeGlassPercent}
              onChange={(event) => onGlassOpacityChange?.(Number(event.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[var(--md-surface-container-high)] accent-[var(--md-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
            />
            <p className="mt-2 text-xs font-normal text-[var(--md-on-surface-variant)]">
              0% is fully clear, 100% is solid white.
            </p>
          </div>
        </Section>

        <Section
          icon={LayoutGrid}
          title="Widgets"
          description="Show or hide the widgets on your new tab."
        >
          <ToggleRow
            title="Show Shortcuts"
            caption={showShortcuts ? 'Shortcuts are visible' : 'Shortcuts are hidden'}
            label="Toggle shortcuts widget"
            checked={showShortcuts}
            onChange={() => onShowShortcutsChange?.(!showShortcuts)}
          />

          <div className={DIVIDER} />

          <ToggleRow
            title="Show To-Do"
            caption={showTodos ? 'To-Do widget is visible' : 'To-Do widget is hidden'}
            label="Toggle To-Do widget"
            checked={showTodos}
            onChange={() => onShowTodosChange?.(!showTodos)}
          />

          <div className={DIVIDER} />

          <ToggleRow
            title="Show Bookmarks"
            caption={showBookmarks ? 'Bookmarks button is visible' : 'Bookmarks button is hidden'}
            label="Toggle bookmarks widget"
            checked={showBookmarks}
            onChange={() => onShowBookmarksChange?.(!showBookmarks)}
          />

          <div className={DIVIDER} />

          <ToggleRow
            title="Show AI FAB"
            caption={showAiDock ? 'AI speed dial is visible' : 'AI speed dial is hidden'}
            label="Toggle AI floating action button"
            checked={showAiDock}
            onChange={() => onShowAiDockChange?.(!showAiDock)}
          />
        </Section>

        <Section
          icon={Link2}
          title="Shortcuts"
          description="Add, edit or remove the links shown on your new tab."
        >
          <LinkList
            items={safeShortcuts}
            emptyText="No shortcuts yet."
            addLabel="Add Shortcut"
            onAdd={() => openAddLink('shortcuts')}
            onEdit={(index) => openEditLink('shortcuts', index, safeShortcuts[index])}
            onRemove={removeShortcut}
          />
        </Section>

        <Section icon={Sparkles} title="AI Tools" description="The speed dial shows the first five valid links.">
          <LinkList
            items={safeAiTools}
            emptyText="No AI tools yet."
            addLabel="Add AI Tool"
            onAdd={() => openAddLink('aiTools')}
            onEdit={(index) => openEditLink('aiTools', index, safeAiTools[index])}
            onRemove={removeAiTool}
          />
        </Section>

        <Section
          icon={Download}
          title="Backup & Restore"
          description="Export saves your shortcuts, AI tools, bookmarks, to-do list, theme and clock settings in one JSON file. Import writes them back and reloads the page."
        >
          <button
            type="button"
            onClick={handleExportBackup}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--md-primary-container)] px-4 py-3 text-sm font-medium text-[var(--md-on-primary-container)] transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Export Backup
          </button>

          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_20%,transparent)] px-4 py-3 text-sm font-medium text-[var(--md-on-surface)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
          >
            <Upload className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Import Backup
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportBackup}
            className="hidden"
            aria-label="Choose a HomeTab backup file"
          />

          {backupStatus && (
            <p className="mt-3 px-1 text-xs font-normal text-[var(--md-on-surface-variant)]">
              {backupStatus}
            </p>
          )}

          <p className="mt-3 px-1 text-xs font-normal text-[var(--md-on-surface-variant)]">
            Your wallpaper image stays on this device.
          </p>
        </Section>

        <Section
          icon={ListTodo}
          title="To-do notes"
          description="Your list is saved to this browser automatically."
        >
          <form onSubmit={addTodoNote} className="flex gap-2">
            <label htmlFor="hometab-todo-note" className="sr-only">
              New to-do note
            </label>
            <input
              id="hometab-todo-note"
              type="text"
              value={newTodoNote}
              onChange={(event) => setNewTodoNote(event.target.value)}
              placeholder="Add a to-do note..."
              className="min-w-0 flex-1 rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[var(--md-surface-container-high)] px-4 py-2 text-sm font-normal text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)] transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
            />
            <button
              type="submit"
              disabled={!newTodoNote.trim()}
              aria-label="Add to-do note"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--md-primary)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_10%,transparent)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </form>

          {todoItems.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {todoItems.map((todo, index) => (
                <li
                  key={`${todo.text}-${index}`}
                  className="flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] bg-[color-mix(in_srgb,var(--md-surface)_35%,transparent)] px-3 py-2"
                >
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    aria-label={`Mark "${todo.text}" as complete`}
                    onChange={() =>
                      onTodoNotesChange?.(
                        todoItems.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, completed: !item.completed } : item,
                        ),
                      )
                    }
                    className="mt-1 h-4 w-4 shrink-0 accent-[var(--md-primary)]"
                  />
                  <span
                    className={`min-w-0 flex-1 break-words text-sm ${
                      todo.completed
                        ? 'text-[var(--md-on-surface-variant)] line-through'
                        : 'text-[var(--md-on-surface)]'
                    }`}
                  >
                    {todo.text}
                  </span>
                  <button
                    type="button"
                    aria-label={`Delete "${todo.text}"`}
                    onClick={() =>
                      onTodoNotesChange?.(todoItems.filter((_, itemIndex) => itemIndex !== index))
                    }
                    className="shrink-0 rounded-lg p-1 text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] hover:text-[var(--md-on-surface)]"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 flex items-center gap-2 text-xs text-[var(--md-on-surface-variant)]">
              <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
              No to-do notes yet.
            </p>
          )}
        </Section>
      </motion.aside>

      <LinkModal
        isOpen={Boolean(linkEditor)}
        initialTitle={linkEditor?.title ?? ''}
        initialUrl={linkEditor?.url ?? ''}
        onSave={saveLink}
        onCancel={closeLinkEditor}
      />
    </>
  )
}
