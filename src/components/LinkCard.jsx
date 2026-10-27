import { useState } from 'react'
import { sanitizeLinkUrl } from '../utils/links.js'

/** Palette of soft tinted fallback circles (Tailwind classes only). */
const FALLBACK_COLORS = [
  'bg-indigo-500/60',
  'bg-rose-500/60',
  'bg-emerald-500/60',
  'bg-amber-500/60',
  'bg-sky-500/60',
  'bg-violet-500/60',
  'bg-teal-500/60',
  'bg-fuchsia-500/60',
]

/** Safely extracts the hostname for the favicon lookup, '' when unparseable. */
function getHost(url) {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

/** Stable, invisible pick from the fallback palette so each title keeps its color. */
function getFallbackColor(title) {
  let hash = 0

  for (let i = 0; i < title.length; i += 1) {
    hash = (hash * 31 + title.charCodeAt(i)) % 100000
  }

  return FALLBACK_COLORS[hash % FALLBACK_COLORS.length]
}

/**
 * One link tile used by every widget: faux-glass rounded square, circular icon
 * (favicon with letter fallback) and the title underneath. Opens in a new tab.
 *
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.url - should already be sanitized by the parent, but is re-verified here
 * @param {'grid' | 'dock'} [props.variant] - 'dock' renders a more compact tile
 */
export default function LinkCard({ title, url, variant = 'grid' }) {
  const [iconFailed, setIconFailed] = useState(false)

  const safeUrl = sanitizeLinkUrl(url)
  if (!safeUrl || typeof title !== 'string' || !title.trim()) return null

  const trimmedTitle = title.trim()
  const host = getHost(safeUrl)
  const fallbackLetter = trimmedTitle.charAt(0).toUpperCase() || '?'
  const showFavicon = host !== '' && !iconFailed

  const isDock = variant === 'dock'
  const iconSize = isDock ? 'h-9 w-9' : 'h-12 w-12'
  const textSize = isDock ? 'text-[10px]' : 'text-xs'

  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={trimmedTitle}
      className={`group relative flex flex-col items-center gap-2 rounded-3xl border border-white/10 bg-[var(--glass-bg)] text-white backdrop-blur-sm transition-all duration-300 ease-out hover:scale-[1.02] hover:bg-[color-mix(in_srgb,var(--accent-primary)_8%,transparent)] active:scale-95 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 ${
        isDock ? 'w-16 p-2' : 'w-20 p-3'
      }`}
    >
      <span
        className={`flex items-center justify-center overflow-hidden rounded-full transition-shadow duration-200 group-hover:shadow-[0_0_10px_var(--accent-primary)] ${iconSize} ${
          showFavicon ? 'bg-white/10' : getFallbackColor(trimmedTitle)
        }`}
      >
        {showFavicon ? (
                   <img
            src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
            alt=""
            width="64"
            height="64"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setIconFailed(true)}
            className="h-full w-full object-cover rounded-lg"
          />
        ) : (
          <span className={`font-light ${textSize}`}>{fallbackLetter}</span>
        )}
      </span>

      <span className={`max-w-full truncate font-light text-white/70 ${textSize}`}>
        {trimmedTitle}
      </span>
    </a>
  )
}
