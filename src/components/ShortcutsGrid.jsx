import { motion } from 'framer-motion'
import LinkCard from './LinkCard.jsx'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { sanitizeLinkUrl } from '../utils/links.js'

/** First-run defaults, seeded into storage when nothing (or nothing usable) is stored. */
const DEFAULT_SHORTCUTS = [
  { title: 'YouTube', url: 'youtube.com' },
  { title: 'Gmail', url: 'mail.google.com' },
  { title: 'GitHub', url: 'github.com' },
  { title: 'Wikipedia', url: 'wikipedia.org' },
  { title: 'MDN', url: 'developer.mozilla.org' },
]

/**
 * Centered responsive grid of link tiles, rendered below the SearchBar.
 * The list is read from storage under `shortcuts`; the seed fills it on first run.
 */
export default function ShortcutsGrid() {
  const [storedShortcuts] = useLocalStorage('shortcuts', DEFAULT_SHORTCUTS)

  const shortcuts =
    Array.isArray(storedShortcuts) && storedShortcuts.length > 0 ? storedShortcuts : DEFAULT_SHORTCUTS

  return (
    <motion.nav
      aria-label="Shortcuts"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="mx-auto mt-6 grid w-full max-w-2xl grid-cols-3 gap-3 sm:grid-cols-5"
    >
      {shortcuts.map((shortcut) => {
        // Parent-side sanitizing: rejected links are skipped, not rendered.
        const safeUrl = sanitizeLinkUrl(shortcut?.url)
        if (!safeUrl) return null

        return <LinkCard key={safeUrl} title={shortcut.title} url={safeUrl} />
      })}
    </motion.nav>
  )
}
