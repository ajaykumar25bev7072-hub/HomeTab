import { useCallback, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

/** Search engines offered in the pill's right-side switcher (PRD §4.4). */
const SEARCH_ENGINES = [
  { id: 'google', label: 'Google', url: 'https://www.google.com/search?q=' },
  { id: 'bing', label: 'Bing', url: 'https://www.bing.com/search?q=' },
  { id: 'duckduckgo', label: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
  { id: 'brave', label: 'Brave', url: 'https://search.brave.com/search?q=' },
]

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

function SearchBar() {
  const [query, setQuery] = useState('')
  const [searchEngine, setSearchEngine] = useLocalStorage('searchEngine', 'google')

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault()
      const text = query.trim()

      if (!text) return
      window.location.href = lookLikeUrl(text) ? toNavigateUrl(text) : toSearchUrl(searchEngine, text)
    },
    [query, searchEngine],
  )

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="material-card relative mx-auto mt-6 flex w-full max-w-2xl items-center rounded-full! px-6 py-3 transition-all duration-300 ease-out hover:scale-[1.02] hover:bg-[color-mix(in_srgb,var(--accent-primary)_8%,transparent)]"
    >
      <label htmlFor="hometab-search" className="sr-only">
        Search
      </label>

      <Search className="mr-3 h-5 w-5 shrink-0 text-white/40" strokeWidth={1.5} aria-hidden="true" />

      <input
        id="hometab-search"
        type="text"
        value={query}
        spellCheck={false}
        autoComplete="off"
        placeholder="Search the web or enter a URL…"
        onChange={(event) => setQuery(event.target.value)}
        className="min-w-0 flex-1 rounded-full bg-transparent pr-32 text-base font-light text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
      />

      {/* Engine switcher, docked inside the right end of the pill */}
      <span className="absolute right-5 top-1/2 -translate-y-1/2 flex items-center">
        <label htmlFor="hometab-search-engine" className="sr-only">
          Search engine
        </label>
        <select
          id="hometab-search-engine"
          value={searchEngine}
          onChange={(event) => setSearchEngine(event.target.value)}
          className="h-8 appearance-none rounded-full border border-white/10 bg-gray-950 py-0 pl-3 pr-7 text-xs font-light text-[var(--accent-primary)] transition-all duration-300 ease-out hover:text-[var(--accent-hover)] focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none cursor-pointer"
        >
          {SEARCH_ENGINES.map((engine) => (
            <option key={engine.id} value={engine.id} className="bg-gray-900 text-white">
              {engine.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-white/40"
          strokeWidth={2}
          aria-hidden="true"
        />
      </span>
    </form>
  )
}

export default SearchBar
