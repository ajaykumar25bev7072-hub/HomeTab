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
 * One link tile used by every widget: a round app icon with the title centered
 * below it (Android home screen layout). Opens in a new tab.
 *
 * Grid tiles are frosted tonal cards, so they read the same on any wallpaper.
 *
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.url - should already be sanitized by the parent, but is re-verified here
 * @param {'grid' | 'dock' | 'fab'} [props.variant] - 'dock' renders a compact tile,
 *   'fab' renders only a small circle for the AI speed dial
 * @param {number} [props.glassOpacity] - 0 to 100 percent, used by the dock and fab variants
 */
export default function LinkCard({ title, url, variant = 'grid', glassOpacity = 10 }) {
  const [iconFailed, setIconFailed] = useState(false)

  const safeUrl = sanitizeLinkUrl(url)
  if (!safeUrl || typeof title !== 'string' || !title.trim()) return null

  const trimmedTitle = title.trim()
  const host = getHost(safeUrl)
  const fallbackLetter = trimmedTitle.charAt(0).toUpperCase() || '?'
  const showFavicon = host !== '' && !iconFailed

  const isDock = variant === 'dock'
  const isFab = variant === 'fab'
  const iconSize = isDock ? 'h-9 w-9' : isFab ? 'h-6 w-6' : 'h-12 w-12'
  const textSize = isDock ? 'text-[10px]' : 'text-xs'

  // Inline style so the transparency slider always reaches the surface.
  const glassStyle = {
    backgroundColor: `rgba(255, 255, 255, ${(Number(glassOpacity) || 0) / 100})`,
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
  }

  if (isFab) {
    return (
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={trimmedTitle}
        title={trimmedTitle}
        style={glassStyle}
        className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white shadow-lg shadow-black/20 transition-colors duration-200 hover:border-[var(--md-primary)]/60 hover:bg-[color-mix(in_srgb,var(--md-primary)_12%,transparent)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
      >
        <span
          className={`flex items-center justify-center overflow-hidden rounded-full ${iconSize} ${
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
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <span className="text-[10px] font-light">{fallbackLetter}</span>
          )}
        </span>
      </a>
    )
  }

  if (isDock) {
    return (
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={trimmedTitle}
        className="group relative flex w-16 flex-col items-center gap-2 rounded-[24px] bg-[var(--glass-bg)] p-2 text-[var(--md-on-surface)] backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:bg-[color-mix(in_srgb,var(--md-primary)_8%,transparent)] active:scale-95 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
      >
        <span
          className={`flex items-center justify-center overflow-hidden rounded-full transition-shadow duration-200 group-hover:shadow-[0_0_10px_var(--md-primary)] ${iconSize} ${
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
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <span className={`font-light ${textSize}`}>{fallbackLetter}</span>
          )}
        </span>

        <span className={`max-w-full truncate text-center font-normal text-[var(--md-on-surface-variant)] ${textSize}`}>
          {trimmedTitle}
        </span>
      </a>
    )
  }

  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={trimmedTitle}
      className="group relative flex w-20 flex-col items-center gap-2 rounded-[24px] border border-[color-mix(in_srgb,var(--md-outline-variant)_30%,transparent)] bg-[color-mix(in_srgb,var(--md-surface-container)_85%,transparent)] p-3 text-[var(--md-on-surface)] shadow-sm backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--md-primary)_45%,transparent)] active:scale-95 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
    >
      {/* Android home screen icon: a perfect circle with a centered favicon. */}
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--md-primary)_15%,transparent)] transition-colors duration-200 group-hover:bg-[color-mix(in_srgb,var(--md-primary)_24%,transparent)]">
        {showFavicon ? (
          <img
            src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
            alt=""
            width="64"
            height="64"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setIconFailed(true)}
            className="h-7 w-7 rounded-full object-contain"
          />
        ) : (
          <span className="text-sm font-medium text-[var(--md-primary)]">{fallbackLetter}</span>
        )}
      </span>

      <span className="max-w-full truncate text-center text-xs font-normal text-[var(--md-on-surface-variant)]">
        {trimmedTitle}
      </span>
    </a>
  )
}
