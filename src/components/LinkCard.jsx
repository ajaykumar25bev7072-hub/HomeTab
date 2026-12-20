import FaviconBadge from './FaviconBadge.jsx'
import { sanitizeLinkUrl } from '../utils/links.js'

/**
 * One link tile used by every widget.
 *
 * Every variant shows a real 64×64 favicon inside a circular Material You
 * container, so the circle colour follows the user's accent hex. A Lucide
 * Globe shows when the favicon cannot load. Every tile navigates in the
 * current tab, because HomeTab already is the tab.
 *
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.url - should already be sanitized by the parent, but is re-verified here
 * @param {'grid' | 'dock' | 'fab'} [props.variant] - 'dock' renders a compact tile,
 *   'fab' renders only a small circle for the AI speed dial
 */
export default function LinkCard({ title, url, variant = 'grid' }) {
  const safeUrl = sanitizeLinkUrl(url)
  if (!safeUrl || typeof title !== 'string' || !title.trim()) return null

  const trimmedTitle = title.trim()
  const isDock = variant === 'dock'
  const isFab = variant === 'fab'

  if (isFab) {
    return (
      <a
        href={safeUrl}
        rel="noopener noreferrer"
        aria-label={trimmedTitle}
        title={trimmedTitle}
        className="group flex items-center justify-center rounded-full shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
      >
        <FaviconBadge url={safeUrl} size="md" />
      </a>
    )
  }

  if (isDock) {
    return (
      <a
        href={safeUrl}
        rel="noopener noreferrer"
        aria-label={trimmedTitle}
        className="group relative flex w-16 flex-col items-center gap-2 rounded-[24px] p-2 text-[var(--md-on-surface)] transition-all duration-300 ease-out hover:-translate-y-1 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
      >
        <FaviconBadge
          url={safeUrl}
          size="sm"
          className="transition-shadow duration-200 group-hover:shadow-[0_0_10px_var(--md-primary)]"
        />

        <span className="max-w-full truncate text-center text-[10px] font-normal text-[var(--md-on-surface-variant)]">
          {trimmedTitle}
        </span>
      </a>
    )
  }

  return (
    <a
      href={safeUrl}
      rel="noopener noreferrer"
      aria-label={trimmedTitle}
      title={trimmedTitle}
      className="group flex w-20 flex-col items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)]/60"
    >
      <FaviconBadge
        url={safeUrl}
        size="lg"
        className="shadow-sm transition-transform duration-200 group-hover:scale-105"
      />

      <span className="ui-glass max-w-full truncate rounded-full px-2.5 py-0.5 text-center text-xs font-normal">
        {trimmedTitle}
      </span>
    </a>
  )
}
