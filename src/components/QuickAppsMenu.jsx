import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Globe, LayoutGrid } from 'lucide-react'
import { getBrandIcon } from '../utils/brandIcons.jsx'

/** Same spring as the other Material You popovers. */
const SPRING = { type: 'spring', stiffness: 320, damping: 24 }

/** Nine essential apps with their real names and brand hosts. */
const QUICK_APPS = [
  { title: 'Gmail', url: 'https://mail.google.com' },
  { title: 'Drive', url: 'https://drive.google.com' },
  { title: 'Calendar', url: 'https://calendar.google.com' },
  { title: 'YouTube', url: 'https://www.youtube.com' },
  { title: 'Maps', url: 'https://maps.google.com' },
  { title: 'Translate', url: 'https://translate.google.com' },
  { title: 'Docs', url: 'https://docs.google.com' },
  { title: 'Keep', url: 'https://keep.google.com' },
  { title: 'Meet', url: 'https://meet.google.com' },
]

/**
 * Quick Apps launcher, in the top-right header next to Bookmarks and Settings.
 *
 * The button opens a frosted Material You popover with a 3×3 grid of apps.
 * Each app uses a monochrome brand silhouette inside a tonal circle badge.
 * A tile navigates in the current tab, because HomeTab already is a tab.
 *
 * @param {object} props
 * @param {boolean} [props.visible] - show the button at all (hidden in Zen mode)
 * @param {boolean} [props.isOpen]
 * @param {(open: boolean) => void} [props.onOpenChange]
 */
export default function QuickAppsMenu({ visible = true, isOpen = false, onOpenChange }) {
  // Escape closes the popover, like the other floating panels.
  useEffect(() => {
    if (!isOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onOpenChange?.(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onOpenChange])

  if (!visible) return null

  return (
    <>
      <button
        type="button"
        onClick={() => onOpenChange?.(!isOpen)}
        aria-label={isOpen ? 'Close quick apps' : 'Open quick apps'}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="m3-glass fixed right-[8.5rem] top-6 z-30 flex h-11 w-11 items-center justify-center rounded-2xl text-[var(--md-on-surface-variant)] shadow-2xl transition-colors duration-200 hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
      >
        <LayoutGrid className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      </button>

      {/* Invisible click-away catcher, below the popover. */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="quick-apps-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => onOpenChange?.(false)}
            aria-hidden="true"
            className="fixed inset-0 z-30"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="quick-apps-menu"
            role="menu"
            aria-label="Quick apps"
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            transition={SPRING}
            className="m3-glass fixed right-[8.5rem] top-20 z-40 w-[19rem] origin-top-right rounded-[28px] p-3 text-[var(--md-on-surface)] shadow-2xl"
          >
            <p className="mb-2 px-1 text-xs font-medium uppercase tracking-wider text-[var(--md-on-surface-variant)]">
              Quick apps
            </p>

            <div className="grid grid-cols-3 gap-2">
              {QUICK_APPS.map(({ title, url }, index) => {
                const BrandIcon = getBrandIcon(url) ?? Globe

                return (
                  <motion.a
                    key={title}
                    role="menuitem"
                    href={url}
                    initial={{ opacity: 0, y: -6, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ ...SPRING, delay: index * 0.02 }}
                    className="group flex flex-col items-center gap-2 rounded-2xl px-1 py-2 text-[var(--md-on-surface)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_10%,transparent)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] transition-transform duration-200 group-hover:scale-105">
                      <BrandIcon className="h-6 w-6" />
                    </span>
                    <span className="max-w-full truncate text-[10px] font-medium text-[var(--md-on-surface-variant)]">
                      {title}
                    </span>
                  </motion.a>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
