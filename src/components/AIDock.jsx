import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import LinkCard from './LinkCard.jsx'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { DEFAULT_AI_TOOLS } from '../constants/links.js'
import { sanitizeLinkUrl } from '../utils/links.js'

/** Largest number of tools the speed dial shows. */
const MAX_TOOLS = 5

const SPRING = { type: 'spring', stiffness: 300, damping: 20 }

/**
 * Material You speed dial FAB, fixed at the bottom-right corner.
 *
 * A single circular button with a Sparkles icon opens a vertical stack of
 * smaller circles above it. Each circle is one AI tool and opens in a new tab.
 * The tool list persists under the `aiTools` storage key and is edited in
 * Settings → AI Tools.
 */
export default function AIDock() {
  const [storedAiTools] = useLocalStorage('aiTools', DEFAULT_AI_TOOLS)
  const [isOpen, setIsOpen] = useState(false)

  const aiTools = Array.isArray(storedAiTools) ? storedAiTools : DEFAULT_AI_TOOLS

  // Rejected links are dropped before the limit is applied.
  const validTools = aiTools
    .map((tool) => ({ title: tool?.title, url: sanitizeLinkUrl(tool?.url) }))
    .filter((tool) => tool.url)
    .slice(0, MAX_TOOLS)

  // Escape closes the menu; the effect only adds a listener, it sets no state now.
  useEffect(() => {
    if (!isOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  if (validTools.length === 0) return null

  return (
    <>
      {/* Invisible click-away catcher, below the menu but above the page. */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="ai-fab-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-30"
          />
        )}
      </AnimatePresence>

      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-center gap-3">
        <div className="flex flex-col-reverse items-center gap-3">
          <AnimatePresence>
            {isOpen &&
              validTools.map((tool, index) => (
                <motion.div
                  key={tool.url}
                  initial={{ opacity: 0, y: 16, scale: 0.7 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.7 }}
                  transition={{ ...SPRING, delay: isOpen ? index * 0.05 : 0 }}
                  className="flex items-center justify-center"
                >
                  <LinkCard title={tool.title} url={tool.url} variant="fab" />
                </motion.div>
              ))}
          </AnimatePresence>
        </div>

        <motion.button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-label={isOpen ? 'Close AI tools' : 'Open AI tools'}
          aria-expanded={isOpen}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className="flex h-14 w-14 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--md-on-primary-container)_15%,transparent)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] shadow-lg transition-colors duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
        >
          <motion.span
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={SPRING}
            className="flex items-center justify-center"
          >
            <Sparkles className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
          </motion.span>
        </motion.button>
      </div>
    </>
  )
}
