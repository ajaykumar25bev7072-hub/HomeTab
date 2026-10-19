import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Clock as ClockIcon, Image as ImageIcon, X } from 'lucide-react'
import { BACKGROUND_PRESETS } from '../constants/background.js'

const GLASS = 'bg-white/5 border border-white/10 rounded-2xl shadow-2xl'

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="mb-5">
      <div className="mb-3 flex items-center gap-2">
        <Icon className="h-4 w-4 text-white/60" strokeWidth={1.5} />
        <h2 className="text-sm font-light uppercase tracking-[0.2em] text-white/60">{title}</h2>
      </div>

      <div className={`${GLASS} p-6`}>{children}</div>

      {description && <p className="mt-2 px-1 text-xs font-light text-white/40">{description}</p>}
    </section>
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
 */
export default function SettingsDrawer({
  isOpen,
  onClose,
  backgroundImage,
  onBackgroundImageChange,
  backgroundGradient,
  onBackgroundGradientChange,
  format = '24h',
  onFormatChange,
}) {
  const is24Hour = format === '24h'
  const hasImage = typeof backgroundImage === 'string' && backgroundImage.trim().length > 0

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
        onClick={onClose}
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
          onClick={onClose}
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
          description="Paste any direct image URL. Leave it empty to use a preset color."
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
            onChange={(event) => onBackgroundImageChange?.(event.target.value)}
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm font-light text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none transition-colors duration-200"
          />

          {hasImage && (
            <button
              type="button"
              onClick={() => onBackgroundImageChange?.('')}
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
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-light">24-hour format</p>
              <p className="mt-0.5 text-xs font-light text-white/40">
                Currently showing {is24Hour ? '24h' : '12h'}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={is24Hour}
              aria-label="Toggle 24-hour format"
              onClick={() => onFormatChange?.(is24Hour ? '12h' : '24h')}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-white/10 transition-colors duration-200 ${
                is24Hour ? 'bg-indigo-500/70' : 'bg-white/10'
              }`}
            >
              <motion.span
                initial={false}
                animate={{ x: is24Hour ? 26 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="block h-4 w-4 rounded-full bg-white shadow-lg"
              />
            </button>
          </div>
        </Section>
      </motion.aside>
    </>
  )
}
