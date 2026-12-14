import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Search, Sparkles } from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { DEFAULT_AI_TOOLS } from '../constants/links.js'
import { sanitizeLinkUrl } from '../utils/links.js'
import { glassSurface } from '../utils/glass.js'

/** Search engines offered in the pill's right-side switcher (PRD §4.4). */
const SEARCH_ENGINES = [
  { id: 'google', label: 'Google', url: 'https://www.google.com/search?q=' },
  { id: 'bing', label: 'Bing', url: 'https://www.bing.com/search?q=' },
  { id: 'duckduckgo', label: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
  { id: 'brave', label: 'Brave', url: 'https://search.brave.com/search?q=' },
]

/** Same spring as the bottom AI speed dial. */
const SPRING = { type: 'spring', stiffness: 300, damping: 20 }

/** Logic A — URL detection: has a dot with no spaces, or starts with http/https. */
function lookLikeUrl(text) {
  const value = text.trim().toLowerCase()
  if (/^https?:\/\//.test(value)) return true
  return value.includes('.') && !value.includes(' ')
}

/** Turns detected-URL text into a navigable URL, adding https:// when missing. */
function toNavigateUrl(text) {
  const value = text.trim()
  return /^https?:\/\//i.test(value) ? value : `https://${value}`
}

/** Logic B — builds the search URL for the selected engine. */
function toSearchUrl(engineId, text) {
  const engine = SEARCH_ENGINES.find((entry) => entry.id === engineId) ?? SEARCH_ENGINES[0]
  return `${engine.url}${encodeURIComponent(text.trim())}`
}

/** Safely extracts the hostname for the favicon lookup, '' when unparseable. */
function getHost(url) {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

/** One compact dropdown row: round favicon and the tool title. */
function AiToolRow({ title, url, index }) {
  const [iconFailed, setIconFailed] = useState(false)

  const host = getHost(url)
  const showFavicon = host !== '' && !iconFailed
  const label = typeof title === 'string' && title.trim() ? title.trim() : host
  const fallbackLetter = label.charAt(0).toUpperCase() || '?'

  return (
    <motion.a
      role="menuitem"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: -6, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.9 }}
      transition={{ ...SPRING, delay: index * 0.04 }}
      className="flex items-center gap-3 rounded-full px-2 py-1.5 outline-none transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_12%,transparent)] focus-visible:bg-[color-mix(in_srgb,var(--md-primary)_12%,transparent)]"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--md-on-surface)_10%,transparent)]">
        {showFavicon ? (
          <img
            src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
            alt=""
            width="64"
            height="64"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setIconFailed(true)}
            className="h-5 w-5 rounded-full object-contain"
          />
        ) : (
          <span className="text-[10px] font-medium text-[var(--md-on-surface-variant)]">
            {fallbackLetter}
          </span>
        )}
      </span>

      <span className="min-w-0 flex-1 truncate text-sm font-normal text-[var(--md-on-surface)]">
        {label}
      </span>
    </motion.a>
  )
}

/**
 * @param {object} props
 * @param {number} [props.glassOpacity] - 0 to 100 percent; 0 is clear, 100 is solid white
 */
function SearchBar({ glassOpacity = 10 }) {
  const [query, setQuery] = useState('')
  const [searchEngine, setSearchEngine] = useLocalStorage('searchEngine', 'google')
  const [storedAiTools] = useLocalStorage('aiTools', DEFAULT_AI_TOOLS)
  const [isAiOpen, setIsAiOpen] = useState(false)

  const aiTools = Array.isArray(storedAiTools) ? storedAiTools : DEFAULT_AI_TOOLS

  // Rejected links are dropped before rendering, same rule as the speed dial.
  const validTools = aiTools
    .map((tool) => ({ title: tool?.title, url: sanitizeLinkUrl(tool?.url) }))
    .filter((tool) => tool.url)

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault()
      const text = query.trim()

      if (!text) return
      window.location.href = lookLikeUrl(text) ? toNavigateUrl(text) : toSearchUrl(searchEngine, text)
    },
    [query, searchEngine],
  )

  // Escape closes the AI dropdown, the same way it closes the speed dial.
  useEffect(() => {
    if (!isAiOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsAiOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isAiOpen])

  // The pill keeps a tonal surface under the glass, so it never washes out.
  const glassStyle = {
    backgroundColor: glassSurface(glassOpacity),
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
  }

  return (
    <div className="relative mx-auto mt-6 w-full max-w-2xl">
      {/* Invisible click-away catcher for the AI dropdown. */}
      <AnimatePresence>
        {isAiOpen && (
          <motion.div
            key="search-ai-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setIsAiOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-30"
          />
        )}
      </AnimatePresence>

      <form
        role="search"
        onSubmit={handleSubmit}
        style={glassStyle}
        className="relative flex h-14 w-full items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] px-5 text-[var(--md-on-surface)] shadow-2xl transition-all duration-300 ease-out focus-within:ring-2 focus-within:ring-[var(--md-primary)]/60"
      >
        <label htmlFor="hometab-search" className="sr-only">
          Search
        </label>

        <Search
          className="h-5 w-5 shrink-0 text-[var(--md-on-surface-variant)]"
          strokeWidth={1.5}
          aria-hidden="true"
        />

        <input
          id="hometab-search"
          type="text"
          value={query}
          spellCheck={false}
          autoComplete="off"
          placeholder="Search the web or enter a URL…"
          onChange={(event) => setQuery(event.target.value)}
          className="min-w-0 flex-1 bg-transparent px-1 text-base font-normal text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)] focus:outline-none"
        />

        {/* Engine switcher chip. */}
        <span className="relative flex shrink-0 items-center">
          <label htmlFor="hometab-search-engine" className="sr-only">
            Search engine
          </label>
          <select
            id="hometab-search-engine"
            value={searchEngine}
            onChange={(event) => setSearchEngine(event.target.value)}
            className="h-8 cursor-pointer appearance-none rounded-full border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container-high)_85%,transparent)] py-0 pl-3 pr-7 text-xs font-medium text-[var(--md-primary)] transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
          >
            {SEARCH_ENGINES.map((engine) => (
              <option
                key={engine.id}
                value={engine.id}
                className="bg-[var(--md-surface-container)] text-[var(--md-on-surface)]"
              >
                {engine.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[var(--md-on-surface-variant)]"
            strokeWidth={2}
            aria-hidden="true"
          />
        </span>

        {/* AI tools button, far right. */}
        <button
          type="button"
          onClick={() => setIsAiOpen((open) => !open)}
          aria-label={isAiOpen ? 'Close AI tools' : 'Open AI tools'}
          aria-expanded={isAiOpen}
          aria-haspopup="menu"
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[var(--md-primary-container)] px-3 text-xs font-medium text-[var(--md-on-primary-container)] shadow-sm transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
        >
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          AI
        </button>
      </form>

      {/* Dropdown opens down from the pill, with the speed-dial spring. */}
      <AnimatePresence>
        {isAiOpen && (
          <motion.div
            key="search-ai-menu"
            role="menu"
            aria-label="AI tools"
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            transition={SPRING}
            style={glassStyle}
            className="absolute right-0 top-[calc(100%+0.5rem)] z-40 w-64 origin-top-right rounded-[28px] border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] p-2 shadow-2xl"
          >
            {validTools.length > 0 ? (
              validTools.map((tool, index) => (
                <AiToolRow key={tool.url} title={tool.title} url={tool.url} index={index} />
              ))
            ) : (
              <p className="px-3 py-2 text-xs font-normal text-[var(--md-on-surface-variant)]">
                No AI tools yet. Add some in Settings.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default SearchBar
