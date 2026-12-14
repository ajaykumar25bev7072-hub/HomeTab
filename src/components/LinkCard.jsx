import { useState } from 'react'
import { Globe } from 'lucide-react'
import { sanitizeLinkUrl } from '../utils/links.js'
import { getBrandIcon } from '../utils/brandIcons.jsx'

/** Safely extracts the hostname for the favicon lookup, '' when unparseable. */
function getHost(url) {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

/**
 * One link tile used by every widget.
 *
 * The grid variant looks like an Android Material You themed icon: a tonal
 * circle with a monochrome brand silhouette, and a frosted pill label below.
 * Every tile navigates in the current tab.
 *
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.url - should already be sanitized by the parent, but is re-verified here
 * @param {'grid' | 'dock' | 'fab'} [props.variant] - 'dock' renders a compact tile,
 *   'fab' renders only a small circle for the AI speed dial
 */
export default function LinkCard({ title, url, variant = 'grid' }) {
  const [iconFailed, setIconFailed] = useState(false)

  const safeUrl = sanitizeLinkUrl(url)
  if (!safeUrl || typeof title !== 'string' || !title.trim()) return null

  const trimmedTitle = title.trim()
  const host = getHost(safeUrl)
  const BrandIcon = getBrandIcon(safeUrl)
  const showFavicon = host !== '' && !iconFailed && !BrandIcon

  const isDock = variant === 'dock'
  const isFab = variant === 'fab'

  /** Monochrome brand icon first, then the favicon, then a plain Globe. */
  const renderIcon = (className) => {
    if (BrandIcon) return <BrandIcon className={className} />
    if (showFavicon) {
      return (
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
          alt=""
          width="64"
          height="64"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setIconFailed(true)}
          className={`${className} rounded-full object-contain`}
        />
      )
    }

    return <Globe className={className} strokeWidth={1.75} aria-hidden="true" />
  }

  if (isFab) {
    return (
      <a
        href={safeUrl}
        aria-label={trimmedTitle}
        title={trimmedTitle}
        className="m3-glass group flex h-11 w-11 items-center justify-center rounded-full text-[var(--md-on-surface)] shadow-lg transition-colors duration-200 hover:text-[var(--md-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
      >
        {renderIcon('h-5 w-5')}
      </a>
    )
  }

  if (isDock) {
    return (
      <a
        href={safeUrl}
        aria-label={trimmedTitle}
        className="group relative flex w-16 flex-col items-center gap-2 rounded-[24px] p-2 text-[var(--md-on-surface)] transition-all duration-300 ease-out hover:-translate-y-1 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/50"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] transition-shadow duration-200 group-hover:shadow-[0_0_10px_var(--md-primary)]">
          {renderIcon('h-5 w-5')}
        </span>

        <span className="max-w-full truncate text-center text-[10px] font-normal text-[var(--md-on-surface-variant)]">
          {trimmedTitle}
        </span>
      </a>
    )
  }

  return (
    <a
      href={safeUrl}
      aria-label={trimmedTitle}
      title={trimmedTitle}
      className="group flex w-20 flex-col items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)]/60"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] shadow-sm transition-transform duration-200 group-hover:scale-105 active:scale-95">
        {renderIcon('h-7 w-7')}
      </span>

      <span className="m3-glass max-w-full truncate rounded-full px-2.5 py-0.5 text-center text-xs font-normal text-[var(--md-on-surface)]">
        {trimmedTitle}
      </span>
    </a>
  )
}
