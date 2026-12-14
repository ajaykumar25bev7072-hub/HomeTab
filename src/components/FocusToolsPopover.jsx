import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Pause, Play, RotateCcw, Trash2 } from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

/** Same spring as the other Material You popovers. */
const SPRING = { type: 'spring', stiffness: 320, damping: 24 }

/** Preset length of each mode, in seconds. */
const PRESETS = { focus: 25 * 60, break: 5 * 60 }
const MODE_LABELS = { focus: 'Focus', break: 'Break' }

/** Turns a number of seconds into `mm:ss`. */
function formatClock(totalSeconds) {
  const safeSeconds = Math.max(0, Math.round(totalSeconds))
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

const PILL_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[var(--md-primary-container)] px-4 py-2 text-sm font-medium text-[var(--md-on-primary-container)] transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50'

const QUIET_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]'

/**
 * Compact focus tools for the bottom-left pill.
 *
 * Two pill tabs sit in one frosted panel:
 * - Focus Timer: a 25-minute focus preset and a 5-minute break preset, with
 *   Start/Pause and Reset. The live countdown also shows in the tab title.
 * - Scratchpad: a local textarea that saves on every keystroke.
 *
 * @param {object} props
 * @param {boolean} [props.isOpen]
 * @param {(open: boolean) => void} [props.onOpenChange]
 */
export default function FocusToolsPopover({ isOpen = false, onOpenChange }) {
  const [tab, setTab] = useState('timer')
  const [mode, setMode] = useState('focus')
  const [secondsLeft, setSecondsLeft] = useState(PRESETS.focus)
  const [isRunning, setIsRunning] = useState(false)
  const [copyState, setCopyState] = useState('idle')
  const [scratchpad, setScratchpad] = useLocalStorage('scratchpad', '')

  // The countdown is driven by a target time, so a slow frame cannot drift.
  const endAtRef = useRef(0)

  useEffect(() => {
    if (!isOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onOpenChange?.(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onOpenChange])

  useEffect(() => {
    if (!isRunning) return undefined

    const tick = () => {
      const remaining = Math.max(0, Math.round((endAtRef.current - Date.now()) / 1000))
      setSecondsLeft(remaining)
      if (remaining === 0) setIsRunning(false)
    }

    const intervalId = window.setInterval(tick, 250)
    return () => window.clearInterval(intervalId)
  }, [isRunning])

  // The tab title carries the countdown while it runs, and only then.
  const modeLabel = MODE_LABELS[mode]
  const clockText = formatClock(secondsLeft)

  useEffect(() => {
    document.title = isRunning ? `${clockText} • ${modeLabel}` : 'New Tab'
  }, [isRunning, clockText, modeLabel])

  // Leaving the page must not keep a stale title in the tab.
  useEffect(
    () => () => {
      document.title = 'New Tab'
    },
    [],
  )

  const startOrPause = () => {
    if (isRunning) {
      setIsRunning(false)
      return
    }

    // A finished timer starts again from the full preset.
    const remaining = secondsLeft > 0 ? secondsLeft : PRESETS[mode]
    setSecondsLeft(remaining)
    endAtRef.current = Date.now() + remaining * 1000
    setIsRunning(true)
  }

  const resetTimer = () => {
    setIsRunning(false)
    setSecondsLeft(PRESETS[mode])
  }

  const selectPreset = (nextMode) => {
    setIsRunning(false)
    setMode(nextMode)
    setSecondsLeft(PRESETS[nextMode])
  }

  const copyScratchpad = async () => {
    try {
      await navigator.clipboard.writeText(scratchpad)
      setCopyState('copied')
      window.setTimeout(() => setCopyState('idle'), 1500)
    } catch {
      setCopyState('denied')
    }
  }

  const clearScratchpad = () => {
    setScratchpad('')
    setCopyState('idle')
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section
          key="focus-tools"
          role="dialog"
          aria-label="Focus tools"
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={SPRING}
          className="m3-glass fixed bottom-24 left-6 z-40 w-80 max-w-[calc(100vw-3rem)] origin-bottom-left rounded-[28px] p-5 text-[var(--md-on-surface)] shadow-2xl"
        >
          <div
            role="tablist"
            aria-label="Focus tools tabs"
            className="mb-4 flex gap-1 rounded-full bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'timer'}
              onClick={() => setTab('timer')}
              className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)] ${
                tab === 'timer'
                  ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              Focus Timer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'scratch'}
              onClick={() => setTab('scratch')}
              className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)] ${
                tab === 'scratch'
                  ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              Scratchpad
            </button>
          </div>

          {tab === 'timer' ? (
            <div role="tabpanel" aria-label="Focus timer">
              <div className="mb-3 flex items-center justify-center gap-2">
                <button
                  type="button"
                  aria-pressed={mode === 'focus'}
                  onClick={() => selectPreset('focus')}
                  className={mode === 'focus' ? PILL_BUTTON : QUIET_BUTTON}
                >
                  25 min Focus
                </button>
                <button
                  type="button"
                  aria-pressed={mode === 'break'}
                  onClick={() => selectPreset('break')}
                  className={mode === 'break' ? PILL_BUTTON : QUIET_BUTTON}
                >
                  5 min Break
                </button>
              </div>

              <p
                aria-live="polite"
                className="my-3 text-center font-mono text-4xl font-medium tabular-nums text-[var(--md-on-surface)]"
              >
                {clockText}
              </p>
              <p className="mb-4 text-center text-xs font-normal uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                {isRunning ? `${modeLabel} · running` : `${modeLabel} · paused`}
              </p>

              <div className="flex items-center justify-center gap-2">
                <button type="button" onClick={startOrPause} className={PILL_BUTTON}>
                  {isRunning ? (
                    <Pause className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  {isRunning ? 'Pause' : 'Start'}
                </button>
                <button type="button" onClick={resetTimer} className={QUIET_BUTTON}>
                  <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>
          ) : (
            <div role="tabpanel" aria-label="Scratchpad">
              <label htmlFor="hometab-scratchpad" className="sr-only">
                Scratchpad notes
              </label>
              <textarea
                id="hometab-scratchpad"
                value={scratchpad}
                onChange={(event) => setScratchpad(event.target.value)}
                rows={6}
                placeholder="Jot a quick note. It saves as you type."
                className="w-full resize-none rounded-[20px] border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container-high)_70%,transparent)] p-3 text-sm font-normal leading-6 text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
              />

              {copyState === 'denied' && (
                <p role="status" className="mt-2 text-xs text-rose-400">
                  Clipboard access was denied by the browser.
                </p>
              )}

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-xs font-normal text-[var(--md-on-surface-variant)]">
                  {scratchpad.length} characters · saved locally
                </span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={copyScratchpad} className={PILL_BUTTON}>
                    {copyState === 'copied' ? (
                      <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    {copyState === 'copied' ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={clearScratchpad}
                    className={QUIET_BUTTON}
                    aria-label="Clear the scratchpad"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.section>
      )}
    </AnimatePresence>
  )
}
