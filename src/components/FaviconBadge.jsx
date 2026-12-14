import { useState } from 'react'
import { Globe } from 'lucide-react'

/**
 * Circular Material You badge that holds a real site favicon.
 *
 * The circle is painted with `--md-primary-container`, which itself is mixed
 * from the user's `--accent-primary` hex. The circle therefore follows every
 * accent change, and no icon is ever drawn on a black square.
 *
 * If the favicon cannot load, a Lucide Globe takes its place.
 */

/** Badge and icon sizes for the three places a tile is used. */
const SIZES = {
  sm: { badge: 'h-9 w-9', icon: 'h-5 w-5' },
  md: { badge: 'h-11 w-11', icon: 'h-6 w-6' },
  lg: { badge: 'h-14 w-14', icon: 'h-7 w-7' },
}

const TONAL_CIRCLE =
  'bg-[var(--md-primary-container)] border border-[color-mix(in_srgb,var(--md-primary)_30%,transparent)]'

/** Safely extracts the hostname for the favicon lookup, '' when unparseable. */
function getHost(url) {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

/**
 * @param {object} props
 * @param {string} props.url - the link the favicon belongs to
 * @param {'sm' | 'md' | 'lg'} [props.size] - 36px, 44px or 56px circle
 * @param {string} [props.className] - extra classes for the circle
 */
export default function FaviconBadge({ url, size = 'md', className = '' }) {
  const [hasFailed, setHasFailed] = useState(false)

  const host = getHost(url)
  const dimensions = SIZES[size] ?? SIZES.md
  const showFavicon = host !== '' && !hasFailed

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full text-[var(--md-on-primary-container)] ${TONAL_CIRCLE} ${dimensions.badge} ${className}`}
    >
      {showFavicon ? (
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
          alt=""
          width="64"
          height="64"
          loading="lazy"
          decoding="async"
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setHasFailed(true)}
          className={`${dimensions.icon} rounded-full object-contain`}
        />
      ) : (
        <Globe className={dimensions.icon} strokeWidth={1.75} />
      )}
    </span>
  )
}
