import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bookmark, Plus, X } from 'lucide-react'
import LinkModal from './LinkModal.jsx'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { sanitizeLinkUrl } from '../utils/links.js'
import { glassSurface } from '../utils/glass.js'

/** Returns a hostname for the row caption, '' when the URL cannot be parsed. */
function getHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/**
 * Floating bookmarks panel, pinned in the top-right corner next to settings.
 * Panel visibility is controlled by App so only one panel is open at a time.
 *
 * @param {object} props
 * @param {boolean} [props.visible] - show the trigger button at all
 * @param {boolean} [props.isOpen]
 * @param {() => void} [props.onOpen]
 * @param {() => void} [props.onClose]
 * @param {number} [props.glassOpacity] - 0 to 100 percent; 0 is clear, 100 is solid white
 */
export default function BookmarksWidget({
  visible = true,
  isOpen = false,
  onOpen,
  onClose,
  glassOpacity = 10,
}) {
  const [bookmarks, setBookmarks] = useLocalStorage('bookmarks', [])
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false)
  const safeBookmarks = Array.isArray(bookmarks) ? bookmarks : []

  // Escape closes the panel, like the other floating panels.
  useEffect(() => {
    if (!isOpen) return undefined

    const onKeyDown = (event) => {
      // The link modal handles its own Escape key.
      if (event.key === 'Escape' && !isLinkModalOpen) onClose?.()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, isLinkModalOpen, onClose])

  const glassStyle = {
    backgroundColor: glassSurface(glassOpacity),
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
  }

  const saveBookmark = (title, url) => {
    setBookmarks((current) => [...(Array.isArray(current) ? current : []), { title, url }])
    setIsLinkModalOpen(false)
  }

  const removeBookmark = (index) => {
    setBookmarks((current) =>
      (Array.isArray(current) ? current : []).filter((_, itemIndex) => itemIndex !== index),
    )
  }

  if (!visible) return null

  return (
    <>
      <button
        type="button"
        onClick={isOpen ? onClose : onOpen}
        aria-label={isOpen ? 'Close bookmarks' : 'Open bookmarks'}
        aria-expanded={isOpen}
        className="fixed right-20 top-6 z-30 flex h-11 w-11 items-center justify-center rounded-2xl border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container)_85%,transparent)] text-[var(--md-on-surface-variant)] shadow-2xl transition-colors duration-200 hover:bg-[var(--md-surface-container-high)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
      >
        <Bookmark className="h-5 w-5" strokeWidth={1.5} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            role="dialog"
            aria-label="Bookmarks"
            initial={{ opacity: 0, x: 24, y: -8 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 24, y: -8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            style={glassStyle}
            className="fixed right-6 top-20 z-40 flex max-h-[70vh] w-[350px] max-w-[calc(100vw-3rem)] flex-col rounded-[28px] border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] p-5 text-[var(--md-on-surface)] shadow-2xl"
          >
            <header className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                  Bookmarks
                </h2>
                <p className="mt-1 text-xs font-normal text-[var(--md-on-surface-variant)]">
                  {safeBookmarks.length} saved
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close bookmarks"
                className="rounded-full p-1.5 text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </header>

            <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
              {safeBookmarks.map((bookmark, index) => {
                const safeUrl = sanitizeLinkUrl(bookmark?.url)
                if (!safeUrl) return null

                const title =
                  typeof bookmark?.title === 'string' && bookmark.title.trim()
                    ? bookmark.title.trim()
                    : safeUrl

                return (
                  <li
                    key={`${safeUrl}-${index}`}
                    className="flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] px-3 py-2 transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_10%,transparent)]"
                  >
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={safeUrl}
                      className="min-w-0 flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)]"
                    >
                      <span className="block truncate text-sm font-normal text-[var(--md-on-surface)]">
                        {title}
                      </span>
                      <span className="block truncate text-xs font-normal text-[var(--md-on-surface-variant)]">
                        {getHost(safeUrl) || safeUrl}
                      </span>
                    </a>

                    <button
                      type="button"
                      onClick={() => removeBookmark(index)}
                      aria-label={`Delete bookmark ${title}`}
                      title="Delete bookmark"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-rose-500/20 hover:text-rose-400 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </li>
                )
              })}

              {safeBookmarks.length === 0 && (
                <li className="py-8 text-center text-sm font-normal text-[var(--md-on-surface-variant)]">
                  No bookmarks yet.
                </li>
              )}
            </ul>

            <button
              type="button"
              onClick={() => setIsLinkModalOpen(true)}
              className="mt-3 flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--md-primary-container)] px-4 py-2.5 text-sm font-medium text-[var(--md-on-primary-container)] transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
            >
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              Add Bookmark
            </button>
          </motion.aside>
        )}
      </AnimatePresence>

      <LinkModal
        isOpen={isLinkModalOpen}
        initialTitle=""
        initialUrl=""
        onSave={saveBookmark}
        onCancel={() => setIsLinkModalOpen(false)}
      />
    </>
  )
}
