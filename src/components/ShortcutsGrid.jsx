import { motion } from 'framer-motion'
import LinkCard from './LinkCard.jsx'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { DEFAULT_SHORTCUTS } from '../constants/links.js'
import { sanitizeLinkUrl } from '../utils/links.js'

/**
 * Centered responsive grid of shortcut tiles, rendered below the SearchBar.
 * The list persists under `shortcuts`. Shortcuts are added, edited and removed
 * in Settings → Shortcuts, so the homescreen has no "+ Add" tile.
 */
export default function ShortcutsGrid() {
  const [storedShortcuts] = useLocalStorage('shortcuts', DEFAULT_SHORTCUTS)

  const shortcuts = Array.isArray(storedShortcuts) ? storedShortcuts : DEFAULT_SHORTCUTS

  return (
    <motion.nav
      aria-label="Shortcuts"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="mx-auto mt-6 flex w-full max-w-2xl flex-wrap items-start justify-center gap-x-4 gap-y-5 sm:gap-x-6"
    >
      {shortcuts.map((shortcut, index) => {
        // Parent-side sanitizing: rejected links are skipped, not rendered.
        const safeUrl = sanitizeLinkUrl(shortcut?.url)
        if (!safeUrl) return null

        return (
          <LinkCard
            key={`${safeUrl}-${index}`}
            title={shortcut.title}
            url={safeUrl}
          />
        )
      })}
    </motion.nav>
  )
}
