import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link2 } from 'lucide-react'
import { sanitizeLinkUrl } from '../utils/links.js'

const SPRING = { type: 'spring', stiffness: 320, damping: 26 }

/**
 * The inner form lives in its own component so it starts from fresh values
 * every time the modal opens. The parent remounts it with a new `key`.
 */
function LinkForm({ initialTitle, initialUrl, onSave, onCancel }) {
  const [title, setTitle] = useState(initialTitle)
  const [url, setUrl] = useState(initialUrl)
  const [error, setError] = useState('')

  // Escape closes the modal, the same way it closes the panels and dropdowns.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCancel?.()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  const handleSubmit = (event) => {
    event.preventDefault()

    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setError('Enter a title.')
      return
    }

    const safeUrl = sanitizeLinkUrl(url)
    if (!safeUrl) {
      setError('Enter a valid URL.')
      return
    }

    onSave?.(cleanTitle, safeUrl)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <header className="flex items-center gap-2 pr-8">
        <Link2 className="h-4 w-4 text-[var(--md-on-surface-variant)]" strokeWidth={1.5} aria-hidden="true" />
        <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--md-on-surface-variant)]">
          Link details
        </h2>
      </header>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="hometab-link-title" className="px-2 text-xs text-[var(--md-on-surface-variant)]">
          Title
        </label>
        <input
          id="hometab-link-title"
          type="text"
          value={title}
          spellCheck={false}
          autoComplete="off"
          placeholder="Notion"
          onChange={(event) => setTitle(event.target.value)}
          className="w-full rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[var(--md-surface-container-high)] px-5 py-3 text-sm font-normal text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="hometab-link-url" className="px-2 text-xs text-[var(--md-on-surface-variant)]">
          URL
        </label>
        <input
          id="hometab-link-url"
          type="text"
          inputMode="url"
          value={url}
          spellCheck={false}
          autoComplete="off"
          placeholder="notion.so"
          onChange={(event) => setUrl(event.target.value)}
          className="w-full rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[var(--md-surface-container-high)] px-5 py-3 text-sm font-normal text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
        />
      </div>

      {error && <p className="px-2 text-xs text-rose-400">{error}</p>}

      <footer className="mt-1 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full px-5 py-2.5 text-sm font-medium text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-full bg-[var(--md-primary-container)] px-6 py-2.5 text-sm font-medium text-[var(--md-on-primary-container)] shadow-sm transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
        >
          Save
        </button>
      </footer>
    </form>
  )
}

/**
 * Reusable Material You modal for adding or editing one link.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {string} [props.initialTitle]
 * @param {string} [props.initialUrl]
 * @param {(title: string, url: string) => void} [props.onSave] - gets the sanitized URL
 * @param {() => void} [props.onCancel]
 */
export default function LinkModal({
  isOpen = false,
  initialTitle = '',
  initialUrl = '',
  onSave,
  onCancel,
}) {
  const safeTitle = typeof initialTitle === 'string' ? initialTitle : ''
  const safeUrl = typeof initialUrl === 'string' ? initialUrl : ''

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
          <motion.div
            key="link-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onCancel}
            aria-hidden="true"
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />

          <motion.div
            key="link-modal-card"
            role="dialog"
            aria-modal="true"
            aria-label="Link details"
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={SPRING}
            style={{ backgroundColor: 'color-mix(in srgb, var(--md-surface-container) 95%, transparent)' }}
            className="relative w-full max-w-sm rounded-[28px] border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] p-6 text-[var(--md-on-surface)] shadow-2xl backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={onCancel}
              aria-label="Close"
              className="absolute right-4 top-4 rounded-full p-1.5 text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>

            <LinkForm
              key={`${safeTitle}|${safeUrl}`}
              initialTitle={safeTitle}
              initialUrl={safeUrl}
              onSave={onSave}
              onCancel={onCancel}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
