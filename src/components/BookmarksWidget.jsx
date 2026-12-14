import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bookmark, History, Plus, Search, X } from 'lucide-react'
import LinkModal from './LinkModal.jsx'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { sanitizeLinkUrl } from '../utils/links.js'

/** Returns a hostname for the row caption, '' when the URL cannot be parsed. */
function getHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/**
 * Returns the Chrome bookmarks API, or null on a normal web page.
 * `globalThis` keeps the lookup safe where `chrome` does not exist.
 */
function getBookmarksApi() {
  if (typeof globalThis === 'undefined') return null
  const api = globalThis.chrome?.bookmarks
  return api && typeof api.getTree === 'function' ? api : null
}

/** Returns the Chrome sessions API, or null on a normal web page. */
function getSessionsApi() {
  if (typeof globalThis === 'undefined') return null
  const api = globalThis.chrome?.sessions
  return api && typeof api.getRecentlyClosed === 'function' ? api : null
}

/** Flattens the bookmark tree into a flat list of nodes that have a URL. */
function flattenBookmarkNodes(nodes, output = []) {
  if (!Array.isArray(nodes)) return output

  nodes.forEach((node) => {
    if (node && typeof node.url === 'string' && node.url.trim()) {
      output.push({ id: node.id, title: node.title, url: node.url })
      return
    }

    if (node && Array.isArray(node.children)) flattenBookmarkNodes(node.children, output)
  })

  return output
}

/**
 * Turns `getRecentlyClosed` results into simple rows.
 * A closed window is shown by its first tab, so every row has one URL.
 */
function toRecentTabs(sessions) {
  if (!Array.isArray(sessions)) return []

  return sessions
    .map((session) => {
      const tab = session?.tab ?? session?.window?.tabs?.[0]
      return {
        title: typeof tab?.title === 'string' ? tab.title : '',
        url: sanitizeLinkUrl(tab?.url),
      }
    })
    .filter((item) => item.url)
}

/** One row: round favicon, title, host, and an optional delete button. */
function BookmarkRow({ title, url, onRemove }) {
  const [iconFailed, setIconFailed] = useState(false)

  const host = getHost(url)
  const cleanTitle = typeof title === 'string' && title.trim() ? title.trim() : url
  const fallbackLetter = cleanTitle.charAt(0).toUpperCase() || '?'
  const showFavicon = host !== '' && !iconFailed

  return (
    <li className="flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] px-3 py-2 transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_10%,transparent)]">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)]">
        {showFavicon ? (
          <img
            src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
            alt=""
            width="64"
            height="64"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setIconFailed(true)}
            className="h-4 w-4 rounded-full object-contain"
          />
        ) : (
          <span className="text-[10px] font-medium text-[var(--md-on-surface-variant)]">
            {fallbackLetter}
          </span>
        )}
      </span>

      <a
        href={url}
        title={url}
        className="min-w-0 flex-1 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)]"
      >
        <span className="block truncate text-sm font-normal text-[var(--md-on-surface)]">
          {cleanTitle}
        </span>
        <span className="block truncate text-xs font-normal text-[var(--md-on-surface-variant)]">
          {host || url}
        </span>
      </a>

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Delete bookmark ${cleanTitle}`}
          title="Delete bookmark"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-error,var(--md-on-surface))_18%,transparent)] hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </li>
  )
}

/** Panel tab: Bookmarks or Recently Closed. */
function PanelTab({ active, icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)] ${
        active
          ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
          : 'text-[var(--md-on-surface-variant)] hover:bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] hover:text-[var(--md-on-surface)]'
      }`}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      {label}
    </button>
  )
}

/**
 * Floating bookmarks panel, pinned in the top-right corner next to settings.
 * Panel visibility is controlled by App so only one panel is open at a time.
 *
 * As a Chrome extension it reads the real browser bookmarks with
 * `chrome.bookmarks.getTree()` and the last closed tabs with
 * `chrome.sessions.getRecentlyClosed()`. On the web (localhost, Vercel) those
 * APIs do not exist, so the panel falls back to the saved `bookmarks` list and
 * says that Recently Closed needs the extension.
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
}) {
  const [bookmarks, setBookmarks] = useLocalStorage('bookmarks', [])
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('bookmarks')
  const [searchQuery, setSearchQuery] = useState('')
  const [browserBookmarks, setBrowserBookmarks] = useState(null)
  const [recentTabs, setRecentTabs] = useState([])

  const bookmarksApi = useMemo(() => getBookmarksApi(), [])
  const sessionsApi = useMemo(() => getSessionsApi(), [])
  const isExtension = Boolean(bookmarksApi)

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

  // Reads the real Chrome bookmark tree and stays in step with edits.
  useEffect(() => {
    if (!bookmarksApi) return undefined

    let isActive = true

    const load = () => {
      try {
        bookmarksApi.getTree((tree) => {
          if (!isActive) return
          setBrowserBookmarks(flattenBookmarkNodes(tree))
        })
      } catch {
        // A missing permission must not break the panel.
        if (isActive) setBrowserBookmarks([])
      }
    }

    load()

    const events = [bookmarksApi.onCreated, bookmarksApi.onRemoved, bookmarksApi.onChanged]
    const onChange = () => load()

    events.forEach((event) => event?.addListener?.(onChange))

    return () => {
      isActive = false
      events.forEach((event) => event?.removeListener?.(onChange))
    }
  }, [bookmarksApi])

  // Loads the last 8 closed tabs each time the Recently Closed tab is shown.
  useEffect(() => {
    if (!sessionsApi || !isOpen || activeTab !== 'recent') return undefined

    let isActive = true

    try {
      sessionsApi.getRecentlyClosed({ maxResults: 8 }, (sessions) => {
        if (!isActive) return
        setRecentTabs(toRecentTabs(sessions))
      })
    } catch {
      // A missing permission keeps the list empty; the callback does the update.
    }

    return () => {
      isActive = false
    }
  }, [sessionsApi, isOpen, activeTab])

  // One cleaned list per source, so invalid links are never shown.
  const allBookmarks = useMemo(() => {
    const savedBookmarks = Array.isArray(bookmarks) ? bookmarks : []
    const source = isExtension ? (browserBookmarks ?? []) : savedBookmarks

    return source
      .map((item) => ({
        title: typeof item?.title === 'string' ? item.title : '',
        url: sanitizeLinkUrl(item?.url),
      }))
      .filter((item) => item.url)
  }, [isExtension, browserBookmarks, bookmarks])

  const filteredBookmarks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return allBookmarks

    return allBookmarks.filter(
      (item) =>
        (item.title || '').toLowerCase().includes(query) ||
        item.url.toLowerCase().includes(query),
    )
  }, [allBookmarks, searchQuery])

  const saveBookmark = (title, url) => {
    setBookmarks((current) => [...(Array.isArray(current) ? current : []), { title, url }])
    setIsLinkModalOpen(false)
  }

  const removeBookmark = (index) => {
    setBookmarks((current) =>
      (Array.isArray(current) ? current : []).filter((_, itemIndex) => itemIndex !== index),
    )
  }

  const isRecentTab = activeTab === 'recent'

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
            aria-label="Bookmarks and recently closed tabs"
            initial={{ opacity: 0, x: 24, y: -8 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 24, y: -8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="m3-glass fixed right-6 top-20 z-40 flex max-h-[70vh] w-[350px] max-w-[calc(100vw-3rem)] flex-col rounded-[28px] p-5 text-[var(--md-on-surface)] shadow-2xl"
          >
            <header className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                  {isRecentTab ? 'Recently Closed' : 'Bookmarks'}
                </h2>
                <p className="mt-1 text-xs font-normal text-[var(--md-on-surface-variant)]">
                  {isRecentTab
                    ? `${recentTabs.length} closed tabs`
                    : `${filteredBookmarks.length} of ${allBookmarks.length} ${
                        isExtension ? 'Chrome bookmarks' : 'saved'
                      }`}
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

            <div
              role="tablist"
              aria-label="Panel sections"
              className="mb-3 flex shrink-0 items-center gap-1 rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)] p-1"
            >
              <PanelTab
                active={!isRecentTab}
                icon={Bookmark}
                label="Bookmarks"
                onClick={() => setActiveTab('bookmarks')}
              />
              <PanelTab
                active={isRecentTab}
                icon={History}
                label="Recently Closed"
                onClick={() => setActiveTab('recent')}
              />
            </div>

            {!isRecentTab && (
              <div className="relative mb-3 flex shrink-0 items-center">
                <label htmlFor="hometab-bookmark-search" className="sr-only">
                  Search bookmarks
                </label>
                <Search
                  className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--md-on-surface-variant)]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <input
                  id="hometab-bookmark-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search bookmarks…"
                  spellCheck={false}
                  autoComplete="off"
                  className="w-full rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container-high)_90%,transparent)] py-2 pl-9 pr-3 text-sm font-normal text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
                />
              </div>
            )}

            {isRecentTab ? (
              <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
                {recentTabs.map((tab, index) => (
                  <BookmarkRow key={`${tab.url}-${index}`} title={tab.title} url={tab.url} />
                ))}

                {recentTabs.length === 0 && (
                  <li className="py-8 text-center text-sm font-normal text-[var(--md-on-surface-variant)]">
                    {sessionsApi
                      ? 'No recently closed tabs.'
                      : 'Recently Closed needs the Chrome extension.'}
                  </li>
                )}
              </ul>
            ) : (
              <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
                {filteredBookmarks.map((bookmark, index) => (
                  <BookmarkRow
                    key={`${bookmark.url}-${index}`}
                    title={bookmark.title}
                    url={bookmark.url}
                    onRemove={
                      isExtension
                        ? undefined
                        : () => removeBookmark(allBookmarks.indexOf(bookmark))
                    }
                  />
                ))}

                {filteredBookmarks.length === 0 && (
                  <li className="py-8 text-center text-sm font-normal text-[var(--md-on-surface-variant)]">
                    {allBookmarks.length === 0
                      ? isExtension
                        ? 'Chrome has no bookmarks yet.'
                        : 'No bookmarks yet.'
                      : 'No bookmark matches your search.'}
                  </li>
                )}
              </ul>
            )}

            {!isExtension && !isRecentTab && (
              <button
                type="button"
                onClick={() => setIsLinkModalOpen(true)}
                className="mt-3 flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--md-primary-container)] px-4 py-2.5 text-sm font-medium text-[var(--md-on-primary-container)] transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
              >
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                Add Bookmark
              </button>
            )}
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
