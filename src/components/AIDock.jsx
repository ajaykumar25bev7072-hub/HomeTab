import { motion } from 'framer-motion'
import LinkCard from './LinkCard.jsx'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { sanitizeLinkUrl } from '../utils/links.js'

/** First-run defaults, seeded into storage when nothing (or nothing usable) is stored. */
const DEFAULT_AI_TOOLS = [
  { title: 'ChatGPT', url: 'chat.openai.com' },
  { title: 'Claude', url: 'claude.ai' },
  { title: 'Gemini', url: 'gemini.google.com' },
  { title: 'Perplexity', url: 'perplexity.ai' },
  { title: 'DeepSeek', url: 'chat.deepseek.com' },
  { title: 'Qwen', url: 'chat.qwen.ai' },
]

/**
 * Floating pill dock fixed at bottom-center: "AI Tools" label + compact
 * LinkCards in one row. The list persists under the `aiTools` storage key.
 */
export default function AIDock() {
  const [storedAiTools] = useLocalStorage('aiTools', DEFAULT_AI_TOOLS)

  const aiTools =
    Array.isArray(storedAiTools) && storedAiTools.length > 0 ? storedAiTools : DEFAULT_AI_TOOLS

  return (
    <motion.aside
      aria-label="AI"
      initial={{ opacity: 0, x: '-50%', y: 12 }}
      animate={{ opacity: 1, x: '-50%', y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="material-card fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full! px-3 py-2 transition-all duration-300 ease-out hover:scale-[1.02] hover:bg-[color-mix(in_srgb,var(--accent-primary)_8%,transparent)] hover:shadow-[0_0_10px_var(--accent-primary)]"
    >
      <span className="pl-2 pr-2 text-[10px] font-light uppercase tracking-[0.2em] text-white/40">
        AI Tools
      </span>

      {aiTools.map((tool) => {
        // Parent-side sanitizing: rejected links are skipped, not rendered.
        const safeUrl = sanitizeLinkUrl(tool?.url)
        if (!safeUrl) return null

        return <LinkCard key={safeUrl} title={tool.title} url={safeUrl} variant="dock" />
      })}
    </motion.aside>
  )
}
