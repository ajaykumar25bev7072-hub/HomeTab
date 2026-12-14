import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import LinkCard from './LinkCard.jsx'
import LinkModal from './LinkModal.jsx'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { DEFAULT_SHORTCUTS } from '../constants/links.js'
import { sanitizeLinkUrl } from '../utils/links.js'

/**
 * Centered responsive grid of link tiles, rendered below the SearchBar.
 * The list persists under `shortcuts`. The last tile adds a new shortcut.
 * Shortcuts are removed in the settings drawer, not from the grid.
 *
 * @param {object} props
 * @param {number} [props.glassOpacity] - 0 to 100 percent, passed to every tile
 */
export default function ShortcutsGrid({ glassOpacity = 10 }) {
  const [storedShortcuts, setShortcuts] = useLocalStorage('shortcuts', DEFAULT_SHORTCUTS)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const shortcuts = Array.isArray(storedShortcuts) ? storedShortcuts : DEFAULT_SHORTCUTS

  const addShortcut = (title, url) => {
    setShortcuts((current) => [...(Array.isArray(current) ? current : []), { title, url }])
    setIsModalOpen(false)
  }

  return (
    <motion.nav
      aria-label="Shortcuts"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="mx-auto mt-6 grid w-full max-w-2xl grid-cols-3 gap-3 sm:grid-cols-5"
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
            glassOpacity={glassOpacity}
          />
        )
      })}

      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        aria-label="Add shortcut"
        className="group flex w-20 flex-col items-center gap-2 rounded-[24px] border-2 border-dashed border-[color-mix(in_srgb,var(--md-on-surface-variant)_40%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container)_60%,transparent)] p-3 text-[color-mix(in_srgb,var(--md-on-surface)_80%,transparent)] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[var(--md-primary)] hover:text-[var(--md-on-surface)] active:scale-95 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--md-on-surface)_8%,transparent)] transition-colors duration-200 group-hover:bg-[color-mix(in_srgb,var(--md-primary)_15%,transparent)]">
          <Plus className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <span className="text-xs font-normal">Add</span>
      </button>

      <LinkModal
        isOpen={isModalOpen}
        initialTitle=""
        initialUrl=""
        onSave={addShortcut}
        onCancel={() => setIsModalOpen(false)}
      />
    </motion.nav>
  )
}
