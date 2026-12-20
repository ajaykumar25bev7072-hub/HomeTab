import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Search, Sparkles } from 'lucide-react'
import FaviconBadge from './FaviconBadge.jsx'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { DEFAULT_AI_TOOLS } from '../constants/links.js'
import { getHostname, sanitizeLinkUrl } from '../utils/links.js'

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

/** One compact dropdown row: round favicon and the tool title. */
function AiToolRow({ title, url, index }) {
  const host = getHostname(url)
  const label = typeof title === 'string' && title.trim() ? title.trim() : host

  return (
    <motion.a
      role="menuitem"
      href={url}
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: -6, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.9 }}
      transition={{ ...SPRING, delay: index * 0.04 }}
      className="flex items-center gap-3 rounded-full px-2 py-1.5 outline-none transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_12%,transparent)] focus-visible:bg-[color-mix(in_srgb,var(--md-primary)_12%,transparent)]"
    >
      <FaviconBadge url={url} size="sm" />

      <span className="min-w-0 flex-1 truncate text-sm font-normal text-[var(--md-on-surface)]">
        {label}
      </span>
    </motion.a>
  )
}

/** One row in the search engine menu: favicon, name and active checkmark. */
function EngineRow({ engine, isActive, index, onSelect }) {
  return (
    <motion.button
      type="button"
      role="menuitemradio"
      aria-checked={isActive}
      initial={{ opacity: 0, y: -6, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.94 }}
      transition={{ ...SPRING, delay: index * 0.035 }}
      onMouseDown={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onSelect(engine.id)
      }}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onSelect(engine.id)
      }}
      className={`flex w-full items-center gap-3 rounded-full px-2 py-1.5 text-left outline-none transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_12%,transparent)] focus-visible:bg-[color-mix(in_srgb,var(--md-primary)_12%,transparent)] ${
        isActive ? 'bg-[color-mix(in_srgb,var(--md-primary)_10%,transparent)]' : ''
      }`}
    >
      <FaviconBadge url={engine.url} size="sm" />

      <span className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--md-on-surface)]">
        {engine.label}
      </span>

      {isActive && (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]">
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
        </span>
      )}
    </motion.button>
  )
}

/**
 * @param {object} props
 * @param {import('react').RefObject<HTMLInputElement>} [props.inputRef] - lets App focus the field
 */
function SearchBar({ inputRef }) {
  const [query, setQuery] = useState('')
  const [searchEngine, setSearchEngine] = useLocalStorage('searchEngine', 'google')
  const [storedAiTools] = useLocalStorage('aiTools', DEFAULT_AI_TOOLS)
  const [isAiOpen, setIsAiOpen] = useState(false)
  const [isEngineOpen, setIsEngineOpen] = useState(false)

  const aiTools = Array.isArray(storedAiTools) ? storedAiTools : DEFAULT_AI_TOOLS
  const activeEngine =
    SEARCH_ENGINES.find((engine) => engine.id === searchEngine) ?? SEARCH_ENGINES[0]

  // Rejected links are dropped before rendering, same rule as the speed dial.
  const validTools = useMemo(
    () =>
      aiTools
        .map((tool) => ({ title: tool?.title, url: sanitizeLinkUrl(tool?.url) }))
        .filter((tool) => tool.url),
    [aiTools],
  )

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault()
      const text = query.trim()

      if (!text) return

      const destination = lookLikeUrl(text)
        ? sanitizeLinkUrl(toNavigateUrl(text))
        : toSearchUrl(searchEngine, text)

      if (destination) window.location.href = destination
    },
    [query, searchEngine],
  )

  // Escape closes whichever dropdown is open.
  useEffect(() => {
    if (!isAiOpen && !isEngineOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsAiOpen(false)
        setIsEngineOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isAiOpen, isEngineOpen])

  const selectEngine = (engineId) => {
    setSearchEngine(engineId)
    setIsEngineOpen(false)
  }

  return (
    <div className="relative mx-auto mt-0 w-full max-w-2xl">
      {/* Invisible click-away catcher for the open dropdown. */}
      <AnimatePresence>
        {(isAiOpen || isEngineOpen) && (
          <motion.div
            key="search-dropdown-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => {
              setIsAiOpen(false)
              setIsEngineOpen(false)
            }}
            aria-hidden="true"
            className="fixed inset-0 z-30"
          />
        )}
      </AnimatePresence>

      <form
        role="search"
        onSubmit={handleSubmit}
        className="ui-glass relative z-40 flex h-14 w-full items-center gap-2 rounded-full px-5 transition-all duration-300 ease-out focus-within:ring-2 focus-within:ring-[var(--md-primary)]/60"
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
          ref={inputRef}
          type="text"
          value={query}
          spellCheck={false}
          autoComplete="off"
          placeholder="Search the web or enter a URL…"
          onChange={(event) => setQuery(event.target.value)}
          className="min-w-0 flex-1 bg-transparent px-1 text-base font-normal text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)] focus:outline-none"
        />

        {/* Custom frosted search engine selector. */}
        <span className="relative flex shrink-0 items-center">
          <button
            type="button"
            id="hometab-search-engine"
            aria-label={`Search engine: ${activeEngine.label}`}
            aria-haspopup="menu"
            aria-expanded={isEngineOpen}
            onClick={() => {
              setIsAiOpen(false)
              setIsEngineOpen((open) => !open)
            }}
            className="ui-glass ui-glass-interactive flex h-9 cursor-pointer items-center gap-1.5 rounded-full pl-1.5 pr-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
          >
            <FaviconBadge url={activeEngine.url} size="sm" />
            <span className="hidden sm:inline">{activeEngine.label}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[var(--md-on-surface-variant)] transition-transform duration-200 ${
                isEngineOpen ? 'rotate-180' : ''
              }`}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence>
            {isEngineOpen && (
              <motion.div
                key="search-engine-menu"
                role="menu"
                aria-label="Search engines"
                initial={{ opacity: 0, y: -10, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.94 }}
                transition={SPRING}
                className="ui-glass absolute right-0 top-[calc(100%+0.75rem)] z-40 w-56 origin-top-right rounded-[24px] p-2"
              >
                {SEARCH_ENGINES.map((engine, index) => (
                  <EngineRow
                    key={engine.id}
                    engine={engine}
                    isActive={engine.id === activeEngine.id}
                    index={index}
                    onSelect={selectEngine}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </span>

        {/* AI tools button, far right. */}
        <button
          type="button"
          onClick={() => {
            setIsEngineOpen(false)
            setIsAiOpen((open) => !open)
          }}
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
            className="ui-glass absolute right-0 top-[calc(100%+0.5rem)] z-40 w-64 origin-top-right rounded-[28px] p-2"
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

export default memo(SearchBar)
