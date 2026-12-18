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
import { DEFAULT_SHADER, SHADER_IDS, SHADER_OPTIONS } from '../constants/background.js'
import { DEFAULT_AI_TOOLS, DEFAULT_SHORTCUTS } from '../constants/links.js'
import { getSetting, setSetting, useLocalStorage } from '../hooks/useLocalStorage.js'
import { resizeImageToBlob } from '../utils/imageProcessor.js'
import { deleteWallpaper, saveWallpaper } from '../utils/wallpaperDB.js'

const DIVIDER = 'border-t border-[color-mix(in_srgb,var(--md-primary)_14%,transparent)]'
const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/

/** Six curated Material You accents, shown under the color studio. */
const ACCENT_SWATCHES = [
  { name: 'Emerald', value: '#10b981' },
  { name: 'Ocean', value: '#3b82f6' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Rose', value: '#ec4899' },
  { name: 'Monochrome', value: '#64748b' },
]

/** The live shader cards. `solid` is shown as a separate subtle option. */
const LIVE_SHADERS = SHADER_OPTIONS.filter((option) => option.id !== 'solid')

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
  'animatedBg',
]

const BACKUP_FILE_NAME = 'hometab-backup.json'

/** Keeps the color input valid even if an older, non-hex value is stored. */
function toSafeHex(value) {
  return typeof value === 'string' && HEX_PATTERN.test(value) ? value.toLowerCase() : '#6366f1'
}

function Section({ icon: Icon, title, description, children }) {
  return (
    <section>
      <div className="mb-2 flex items-center gap-2 px-1">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]">
          <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
        </span>
        <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--md-on-surface-variant)]">
          {title}
        </h2>
      </div>

      <div className="m3-glass space-y-3 rounded-[24px] p-4">{children}</div>

      {description && (
        <p className="mt-2 px-1 text-[11px] font-normal leading-relaxed text-[var(--md-on-surface-variant)]">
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
    <div className="flex items-center justify-between gap-4 py-0.5">
      <div className="min-w-0">
        <p className="text-sm font-normal text-[var(--md-on-surface)]">{title}</p>
        <p className="mt-0.5 text-xs font-normal text-[var(--md-on-surface-variant)]">{caption}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] ${
          checked
            ? 'border-[color-mix(in_srgb,var(--md-primary)_60%,transparent)] bg-[var(--md-primary)]'
            : 'border-[color-mix(in_srgb,var(--md-on-surface)_16%,transparent)] bg-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)]'
        }`}
      >
        <motion.span
          initial={false}
          animate={{ x: checked ? 24 : 4 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="block h-5 w-5 rounded-full bg-white shadow-lg"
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
 * @param {'aurora' | 'galaxy' | 'neon' | 'solid'} props.animatedBg
 * @param {(value: string) => void} props.onAnimatedBgChange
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
  animatedBg = DEFAULT_SHADER,
  onAnimatedBgChange,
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
  showBookmarks = true,
  onShowBookmarksChange,
  themeMode = 'dark',
  onThemeModeChange,
}) {
  const is24Hour = format === '24h'
  const isAnalog = clockStyle === 'analog'
  const isLightTheme = themeMode === 'light'
  const hasImage = typeof backgroundImage === 'string' && backgroundImage.trim().length > 0
  const safeAccentColor = toSafeHex(accentColor)
  const safeShader = SHADER_IDS.includes(animatedBg) ? animatedBg : DEFAULT_SHADER
  const safeGlassPercent = Math.round(Math.min(100, Math.max(0, Number(glassOpacity) || 0)))

  // Same keys as the grid and the dock, so edits show up on the page at once.
  const [shortcuts, setShortcuts] = useLocalStorage('shortcuts', DEFAULT_SHORTCUTS)
  const [aiTools, setAiTools] = useLocalStorage('aiTools', DEFAULT_AI_TOOLS)

  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  // Null means the box shows the live accent prop. Typed text sets a draft.
  const [hexDraft, setHexDraft] = useState(null)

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
  const hexValue = hexDraft ?? safeAccentColor.toUpperCase()
  const isHexValid = HEX_PATTERN.test(hexValue)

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
        className="fixed right-0 top-0 z-50 flex h-full w-80 max-w-[92vw] flex-col overflow-hidden border-l border-[color-mix(in_srgb,var(--md-primary)_28%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container)_96%,transparent)] font-light text-[var(--md-on-surface)] backdrop-blur-xl"
      >
        <header className="sticky top-0 z-10 flex shrink-0 items-center justify-between gap-3 border-b border-[color-mix(in_srgb,var(--md-primary)_18%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container)_82%,transparent)] px-5 py-4 backdrop-blur-xl">
          <div className="min-w-0">
            <h1 className="text-lg font-medium tracking-tight text-[var(--md-on-surface)]">Settings</h1>
            <p className="mt-0.5 text-[11px] font-normal text-[var(--md-on-surface-variant)]">
              Saved to this browser automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose?.()
              onOpenChange?.(false)
            }}
            aria-label="Close settings"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--md-primary)_22%,transparent)] text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_12%,transparent)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">

        <Section
          icon={ImageIcon}
          title="Background"
          description="Upload an image, paste a direct URL, or pick a live shader."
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

          <p className="mt-5 text-xs font-normal text-[var(--md-on-surface-variant)]">
            Live backgrounds
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {LIVE_SHADERS.map((option) => {
              const isActive = !hasImage && safeShader === option.id

              return (
                <button
                  key={option.id}
                  type="button"
                  title={option.label}
                  aria-pressed={isActive}
                  onClick={() => {
                    onBackgroundImageErrorDismiss?.()
                    onAnimatedBgChange?.(option.id)
                    onBackgroundImageChange?.('')
                  }}
                  className={`group flex flex-col items-center gap-2 rounded-[20px] border-2 p-2 transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] ${
                    isActive
                      ? 'border-[var(--md-primary)]'
                      : 'border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)]'
                  }`}
                >
                  <span
                    className="h-12 w-full rounded-lg border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)]"
                    style={{ backgroundImage: option.preview }}
                  />
                  <span className="text-[10px] font-normal text-[var(--md-on-surface-variant)]">
                    {option.label}
                  </span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            aria-pressed={!hasImage && safeShader === 'solid'}
            onClick={() => {
              onBackgroundImageErrorDismiss?.()
              onAnimatedBgChange?.('solid')
              onBackgroundImageChange?.('')
            }}
            className={`mt-2 flex w-full items-center justify-between gap-2 rounded-full border px-4 py-2 text-xs font-normal transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] ${
              !hasImage && safeShader === 'solid'
                ? 'border-[var(--md-primary)] text-[var(--md-primary)]'
                : 'border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] text-[var(--md-on-surface-variant)]'
            }`}
          >
            <span>Solid / None</span>
            <span
              aria-hidden="true"
              className="h-4 w-10 rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)]"
              style={{ backgroundImage: SHADER_OPTIONS[3]?.preview }}
            />
          </button>

          <p className="mt-2 text-xs font-normal text-[var(--md-on-surface-variant)]">
            Live shaders follow your accent color and pause when the tab is hidden.
          </p>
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
          description="Pick any accent color. Clocks, icons, borders, and shaders follow it at once."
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

          <div className={DIVIDER} />

          <div>
            <div className="mb-3">
              <p className="text-sm font-normal text-[var(--md-on-surface)]">Accent Color</p>
              <p className="mt-0.5 text-xs font-normal text-[var(--md-on-surface-variant)]">
                Clocks, icons, borders, and shaders follow it at once.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <label
                title="Pick a custom color"
                className="relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-full border-[3px] border-white/25 shadow-lg transition-transform duration-200 hover:scale-105 focus-within:ring-2 focus-within:ring-[var(--md-primary)]"
                style={{ backgroundColor: safeAccentColor }}
              >
                <input
                  type="color"
                  value={safeAccentColor}
                  aria-label="Pick a custom accent color"
                  onChange={(event) => {
                    setHexDraft(null)
                    onAccentColorChange?.(event.target.value)
                  }}
                  className="absolute inset-0 h-full w-full cursor-pointer rounded-full opacity-0"
                />
                <Palette
                  className="pointer-events-none h-5 w-5 text-white drop-shadow-md"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </label>

              <div className="min-w-0 flex-1">
                <label
                  htmlFor="hometab-accent-hex"
                  className="text-[11px] font-medium uppercase tracking-wider text-[var(--md-on-surface-variant)]"
                >
                  Hex code
                </label>
                <div
                  className={`mt-1.5 flex h-10 items-center gap-2 rounded-full border px-4 transition-colors duration-200 ${
                    isHexValid
                      ? 'border-[color-mix(in_srgb,var(--md-primary)_35%,transparent)] bg-[var(--md-surface-container-high)] focus-within:border-[var(--md-primary)]'
                      : 'border-rose-400/70 bg-rose-500/10'
                  }`}
                >
                  <input
                    id="hometab-accent-hex"
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={7}
                    value={hexValue}
                    aria-invalid={!isHexValid}
                    aria-describedby="hometab-accent-hex-hint"
                    onChange={(event) => {
                      const next = event.target.value.toUpperCase()
                      setHexDraft(next)
                      if (HEX_PATTERN.test(next)) onAccentColorChange?.(next.toLowerCase())
                    }}
                    onBlur={() => {
                      if (!isHexValid) setHexDraft(null)
                    }}
                    placeholder="#10B981"
                    className="min-w-0 flex-1 bg-transparent font-mono text-sm uppercase tracking-[0.12em] text-[var(--md-on-surface)] focus:outline-none"
                  />
                  {isHexValid && (
                    <Check
                      className="h-4 w-4 shrink-0 text-[var(--md-primary)]"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p
                  id="hometab-accent-hex-hint"
                  className={`mt-1.5 text-[11px] font-normal ${
                    isHexValid ? 'text-[var(--md-on-surface-variant)]' : 'text-rose-400'
                  }`}
                >
                  {isHexValid ? 'Valid hex color' : 'Use 6 hex digits, like #10B981'}
                </p>
              </div>
            </div>

            <p className="mt-4 text-[11px] font-medium uppercase tracking-wider text-[var(--md-on-surface-variant)]">
              Material You palettes
            </p>
            <div
              role="group"
              aria-label="Material You accent palettes"
              className="mt-2 grid grid-cols-6 gap-1.5"
            >
              {ACCENT_SWATCHES.map((swatch) => {
                const isActive = safeAccentColor === swatch.value

                return (
                  <button
                    key={swatch.value}
                    type="button"
                    onClick={() => {
                      setHexDraft(null)
                      onAccentColorChange?.(swatch.value)
                    }}
                    aria-label={`${swatch.name} accent`}
                    aria-pressed={isActive}
                    title={swatch.name}
                    className="group flex flex-col items-center gap-1.5 rounded-2xl py-1.5 outline-none transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-[var(--md-primary)]"
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-sm transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? 'border-[var(--md-on-surface)]' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: swatch.value }}
                    >
                      {isActive && (
                        <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} aria-hidden="true" />
                      )}
                    </span>
                    <span className="w-full truncate text-center text-[9px] font-medium leading-none text-[var(--md-on-surface-variant)]">
                      {swatch.name}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className={DIVIDER} />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="glass-opacity" className="text-sm font-normal text-[var(--md-on-surface)]">
                Glass opacity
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
              A readability floor keeps text sharp over bright shaders.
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
        </div>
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
