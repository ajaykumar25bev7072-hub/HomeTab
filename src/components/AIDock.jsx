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
 * AI speed dial, rendered in the bottom-right HUD zone.
 *
 * A circular `.ui-icon-btn` opens a vertical stack of favicon circles above
 * it. Each circle is one AI tool and opens in the current tab. The tool list
 * persists under the `aiTools` storage key and is edited in Settings → AI Tools.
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

      <div className="relative flex items-center justify-center">
        <div className="pointer-events-none absolute bottom-full right-0 mb-3 flex flex-col-reverse items-center gap-3">
          <AnimatePresence>
            {isOpen &&
              validTools.map((tool, index) => (
                <motion.div
                  key={tool.url}
                  initial={{ opacity: 0, y: 16, scale: 0.7 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.7 }}
                  transition={{ ...SPRING, delay: isOpen ? index * 0.05 : 0 }}
                  className="pointer-events-auto flex items-center justify-center"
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
          className="ui-icon-btn text-[var(--md-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
        >
          <motion.span
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={SPRING}
            className="flex items-center justify-center"
          >
            <Sparkles className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </motion.span>
        </motion.button>
      </div>
    </>
  )
}
