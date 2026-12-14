import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
<<<<<<< Updated upstream
import { Check, Clock as ClockIcon, Image as ImageIcon, LayoutGrid, Palette, X } from 'lucide-react'
=======
import { Check, Clock as ClockIcon, Image as ImageIcon, ListTodo, Plus, Trash2, X } from 'lucide-react'
>>>>>>> Stashed changes
import { BACKGROUND_PRESETS } from '../constants/background.js'

const GLASS = 'bg-[var(--glass-bg)] border border-white/10 rounded-2xl shadow-2xl'
const ACCENT_COLORS = [
  { id: 'indigo', label: 'Indigo', color: '#6366f1' },
  { id: 'emerald', label: 'Emerald', color: '#10b981' },
  { id: 'rose', label: 'Rose', color: '#f43f5e' },
  { id: 'amber', label: 'Amber', color: '#f59e0b' },
  { id: 'sky', label: 'Sky', color: '#0ea5e9' },
]

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="mb-5">
      <div className="mb-3 flex items-center gap-2 border-l-2 border-[var(--accent-primary)] pl-2">
        <Icon className="h-4 w-4 text-white/60" strokeWidth={1.5} />
        <h2 className="text-sm font-light uppercase tracking-[0.2em] text-white/60">{title}</h2>
      </div>

      <div className={`${GLASS} p-6`}>{children}</div>

      {description && <p className="mt-2 px-1 text-xs font-light text-white/40">{description}</p>}
    </section>
  )
}

/**
 * One labeled setting row with a toggle switch on the right.
 */
function ToggleRow({ title, caption, label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-light">{title}</p>
        <p className="mt-0.5 text-xs font-light text-white/40">{caption}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-white/10 transition-colors duration-200 ${
          checked ? 'bg-[var(--accent-primary)]' : 'bg-white/10'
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
 * Slide-out settings panel.
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {string} props.backgroundImage
 * @param {(value: string) => void} props.onBackgroundImageChange
 * @param {string} props.backgroundGradient
 * @param {(value: string) => void} props.onBackgroundGradientChange
 * @param {'12h' | '24h'} props.format
 * @param {(value: '12h' | '24h') => void} props.onFormatChange
<<<<<<< Updated upstream
 * @param {'digital' | 'analog'} props.clockStyle
 * @param {(value: 'digital' | 'analog') => void} props.onClockStyleChange
 * @param {boolean} props.showShortcuts
 * @param {(value: boolean) => void} props.onShowShortcutsChange
 * @param {boolean} props.showAiDock
 * @param {(value: boolean) => void} props.onShowAiDockChange
 * @param {'indigo' | 'emerald' | 'rose' | 'amber' | 'sky'} props.accentColor
 * @param {(value: string) => void} props.onAccentColorChange
 * @param {number} props.glassOpacity
 * @param {(value: number) => void} props.onGlassOpacityChange
 * @param {boolean} props.showTodos
 * @param {(value: boolean) => void} props.onShowTodosChange
 * @param {(open: boolean) => void} props.onOpenChange
=======
 * @param {{ text: string, completed: boolean }[]} props.todoNotes
 * @param {(value: { text: string, completed: boolean }[]) => void} props.onTodoNotesChange
>>>>>>> Stashed changes
 */
export default function SettingsDrawer({
  isOpen,
  onClose,
  onOpenChange,
  backgroundImage,
  onBackgroundImageChange,
  backgroundImageError,
  onBackgroundImageErrorDismiss,
  backgroundGradient,
  onBackgroundGradientChange,
  format = '24h',
  onFormatChange,
<<<<<<< Updated upstream
  clockStyle = 'digital',
  onClockStyleChange,
  showShortcuts = true,
  onShowShortcutsChange,
  showAiDock = true,
  onShowAiDockChange,
  accentColor = 'indigo',
  onAccentColorChange,
  glassOpacity = 0.1,
  onGlassOpacityChange,
  showTodos = false,
  onShowTodosChange,
=======
  todoNotes = [],
  onTodoNotesChange,
>>>>>>> Stashed changes
}) {
  const [newTodoNote, setNewTodoNote] = useState('')
  const is24Hour = format === '24h'
  const isAnalog = clockStyle === 'analog'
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

  // Close on Escape for keyboard users.
  useEffect(() => {
    if (!isOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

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
        className="w-80 h-full bg-gray-900/95 border-l border-white/10 fixed right-0 top-0 z-50 overflow-y-auto p-6 text-white font-light"
      >
        <button
          type="button"
          onClick={() => {
            onClose?.()
            onOpenChange?.(false)
          }}
          aria-label="Close settings"
          className="absolute right-4 top-4 rounded-2xl p-2 text-white/70 hover:text-white hover:bg-white/10 transition-colors duration-200"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>

        <header className="mb-8 pr-12">
          <h1 className="text-xl font-light tracking-tight">Settings</h1>
          <p className="mt-1 text-xs font-light text-white/40">
            Saved to this browser automatically.
          </p>
        </header>

        <Section
          icon={ImageIcon}
          title="Background"
          description="Paste a direct image URL. Leave it empty to use a preset color."
        >
          <label htmlFor="hometab-bg-url" className="text-xs font-light text-white/60">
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
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm font-light text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none transition-colors duration-200"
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
              className="mt-2 w-full rounded-xl border border-white/10 px-3 py-2 text-xs font-light text-white/70 hover:text-white hover:bg-white/10 transition-colors duration-200"
            >
              Remove image
            </button>
          )}

          <p className="mt-5 text-xs font-light text-white/60">Preset colors</p>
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
                  className={`group flex flex-col items-center gap-2 rounded-xl border p-2 hover:bg-white/10 transition-colors duration-200 ${
                    isActive ? 'border-white/30' : 'border-white/10'
                  }`}
                >
                  <span
                    className="h-8 w-full rounded-lg border border-white/10"
                    style={{ backgroundColor: preset.color }}
                  />
                  <span className="text-[10px] font-light text-white/60 group-hover:text-white/80">
                    {preset.label}
                  </span>
                </button>
              )
            })}
          </div>
        </Section>

        <Section icon={ClockIcon} title="Clock" description="Choose how the time is displayed.">
          {/* Clock style — analog or digital */}
          <ToggleRow
            title="Analog style"
            caption={`Currently showing ${isAnalog ? 'analog' : 'digital'}`}
            label="Toggle analog clock style"
            checked={isAnalog}
            onChange={() => onClockStyleChange?.(isAnalog ? 'digital' : 'analog')}
          />

          <div className="my-4 border-t border-white/10" />

          {/* Time format — 12h or 24h */}
          <ToggleRow
            title="24-hour format"
            caption={`Currently showing ${is24Hour ? '24h' : '12h'}`}
            label="Toggle 24-hour format"
            checked={is24Hour}
            onChange={() => onFormatChange?.(is24Hour ? '12h' : '24h')}
          />
        </Section>

        <Section
          icon={Palette}
          title="Appearance"
          description="Choose your accent and adjust glass transparency."
        >
          <div>
            <p className="text-sm font-light">Accent Color</p>
            <div className="mt-3 flex items-center justify-between gap-2">
              {ACCENT_COLORS.map((accent) => {
                const selected = accentColor === accent.id

                return (
                  <button
                    key={accent.id}
                    type="button"
                    aria-label={`${accent.label} accent`}
                    aria-pressed={selected}
                    title={accent.label}
                    onClick={() => onAccentColorChange?.(accent.id)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] ${
                      selected ? 'border-[var(--accent-primary)]' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: accent.color }}
                  >
                    {selected && <Check className="h-4 w-4 text-white drop-shadow" strokeWidth={3} />}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="my-5 border-t border-white/10" />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="glass-opacity" className="text-sm font-light">Transparency</label>
              <span className="text-xs font-light text-white/50">{Math.round(glassOpacity * 100)}%</span>
            </div>
            <input
              id="glass-opacity"
              type="range"
              min="0.05"
              max="0.3"
              step="0.05"
              value={glassOpacity}
              onChange={(event) => onGlassOpacityChange?.(Number(event.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>
        </Section>

        <Section
          icon={LayoutGrid}
          title="Widgets"
          description="Show or hide the widgets on your new tab."
        >
          {/* Shortcuts grid visibility */}
          <ToggleRow
            title="Show Shortcuts"
            caption={showShortcuts ? 'Shortcuts are visible' : 'Shortcuts are hidden'}
            label="Toggle shortcuts widget"
            checked={showShortcuts}
            onChange={() => onShowShortcutsChange?.(!showShortcuts)}
          />

          <div className="my-4 border-t border-white/10" />

          <ToggleRow
            title="Show To-Do"
            caption={showTodos ? 'To-Do widget is visible' : 'To-Do widget is hidden'}
            label="Toggle To-Do widget"
            checked={showTodos}
            onChange={() => onShowTodosChange?.(!showTodos)}
          />

          <div className="my-4 border-t border-white/10" />

          {/* AI dock visibility */}
          <ToggleRow
            title="Show AI Dock"
            caption={showAiDock ? 'AI dock is visible' : 'AI dock is hidden'}
            label="Toggle AI dock widget"
            checked={showAiDock}
            onChange={() => onShowAiDockChange?.(!showAiDock)}
          />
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
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm font-light text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none transition-colors duration-200"
            />
            <button
              type="submit"
              disabled={!newTodoNote.trim()}
              aria-label="Add to-do note"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 text-white/70 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 transition-colors duration-200"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </form>

          {todoItems.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {todoItems.map((todo, index) => (
                <li
                  key={`${todo.text}-${index}`}
                  className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 px-3 py-2"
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
                    className="mt-1 h-4 w-4 shrink-0 accent-indigo-400"
                  />
                  <span
                    className={`min-w-0 flex-1 break-words text-sm ${
                      todo.completed ? 'text-white/40 line-through' : 'text-white/80'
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
                    className="shrink-0 rounded-lg p-1 text-white/40 hover:bg-white/10 hover:text-white transition-colors duration-200"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 flex items-center gap-2 text-xs text-white/40">
              <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
              No to-do notes yet.
            </p>
          )}
        </Section>
      </motion.aside>
    </>
  )
}
