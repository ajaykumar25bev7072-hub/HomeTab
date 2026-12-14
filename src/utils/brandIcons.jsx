/**
 * Monochrome brand icons for HomeTab.
 *
 * Every icon is a plain 24×24 SVG painted with `fill="currentColor"`, so it
 * takes the colour of its parent. There is no package and no brand logo file.
 *
 * `getBrandIcon(urlOrName)` returns a React component, or null when the value
 * matches no known brand. The caller then shows a favicon or a Globe icon.
 */

/** Wraps SVG children in a coloured component with a 24×24 view box. */
function makeIcon(children) {
  function BrandIcon({ className = 'h-6 w-6', ...rest }) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
        className={className}
        {...rest}
      >
        {children}
      </svg>
    )
  }

  return BrandIcon
}

const ICONS = {
  gmail: makeIcon(
    <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm2 .4v9.6h14V7.4l-7 4.7-7-4.7ZM12 10.2l6.7-4.2H5.3L12 10.2Z" />,
  ),
  youtube: makeIcon(
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M21.6 7.2a2.9 2.9 0 0 0-2-2C17.8 4.8 12 4.8 12 4.8s-5.8 0-7.6.4a2.9 2.9 0 0 0-2 2A30 30 0 0 0 2 12a30 30 0 0 0 .4 4.8 2.9 2.9 0 0 0 2 2c1.8.4 7.6.4 7.6.4s5.8 0 7.6-.4a2.9 2.9 0 0 0 2-2A30 30 0 0 0 22 12a30 30 0 0 0-.4-4.8ZM10 15.5v-7l6 3.5-6 3.5Z"
    />,
  ),
  drive: makeIcon(
    <path d="M8.7 3h6.6l6.4 11.1h-6.6L8.7 3ZM7.5 5.1 1.4 15.6l3.3 5.7 6.1-10.5-3.3-5.7ZM2.7 21.6h12.2l3.3-5.7H6l-3.3 5.7Z" />,
  ),
  calendar: makeIcon(
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M8 2v2h8V2h2v2h.5A2.5 2.5 0 0 1 21 6.5v12A2.5 2.5 0 0 1 18.5 21h-13A2.5 2.5 0 0 1 3 18.5v-12A2.5 2.5 0 0 1 5.5 4H6V2h2Zm11 8H5v8.5h14V10ZM7 3h2v2H7V3Z"
    />,
  ),
  maps: makeIcon(
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z"
    />,
  ),
  meet: makeIcon(
    <path d="M4 6.5h9A2.5 2.5 0 0 1 15.5 9v6a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 15V9A2.5 2.5 0 0 1 4 6.5Zm13.2 3.4 5.3-3.8v11.8l-5.3-3.8v-4.2Z" />,
  ),
  photos: makeIcon(
    <path d="M12 2a5 5 0 0 1 5 5h-5V2Zm10 10a5 5 0 0 1-5 5v-5h5ZM12 22a5 5 0 0 1-5-5h5v5ZM2 12a5 5 0 0 1 5-5v5H2Z" />,
  ),
  translate: makeIcon(
    <path d="M3 4h9v2H9.9c-.4 1.9-1.2 3.5-2.3 4.8 1 .9 2.2 1.6 3.6 2.1l-.7 1.9c-1.7-.6-3.2-1.4-4.5-2.6-1.2 1.1-2.5 2-4 2.7L1 14.9c1.3-.6 2.4-1.3 3.4-2.2-1-.9-1.7-2-2.2-3.2l1.9-.7c.4 1 .9 1.8 1.6 2.5.8-1 1.4-2.1 1.8-3.3H2V4h1Zm8 5h2l4.5 11h-2.2l-1-2.7h-4.6l-1 2.7H6.5L11 9Zm1 2.9-1.6 4h3.2l-1.6-4Z" />,
  ),
  keep: makeIcon(
    <path d="M6 3h10l4 4v14H6V3Zm8 1.8V8h3.2L14 4.8ZM9 12h8v1.7H9V12Zm0 3.6h8v1.7H9v-1.7Z" />,
  ),
  docs: makeIcon(
    <path d="M6 2h8l6 6v14H6V2Zm7 1.8V9h5.2L13 3.8ZM9 12h8v1.7H9V12Zm0 3.6h8v1.7H9v-1.7Z" />,
  ),
  github: makeIcon(
    <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.9c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.4-1.1.6-1.3-2.2-.2-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c2-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.8-4.6 5 .4.3.7 1 .7 1.9v2.9c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" />,
  ),
  wikipedia: makeIcon(
    <path d="M2 5h5.3v1.7l-1.1.2 2.3 8.1 2.3-10h2.4l2.3 10 2.3-8.1-1.2-.2V5H22v1.7l-1.2.2-3.6 12.1h-2.7l-2.4-9.6-2.4 9.6H7L3.4 6.9 2 6.7V5Z" />,
  ),
  spotify: makeIcon(
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.4 14.4a.9.9 0 0 1-1.2.3c-3.1-1.9-7-2.3-11.6-1.3a.9.9 0 1 1-.4-1.7c5-1.1 9.4-.6 12.9 1.4.4.3.6.9.3 1.3Zm1.2-2.8a1.1 1.1 0 0 1-1.5.4c-2.8-1.7-6.9-2.2-10.2-1.2a1.1 1.1 0 1 1-.6-2.1c3.8-1.2 8.5-.6 11.8 1.4.5.3.7 1 .5 1.5Zm.1-2.9C13.9 8.6 8.8 8.4 5.5 9.4a1.4 1.4 0 0 1-.8-2.6c3.8-1.2 9.6-1 13.4 1.3a1.4 1.4 0 0 1-1.4 2.4Z"
    />,
  ),
  chatgpt: makeIcon(
    <path d="M12 2.4a5.4 5.4 0 0 1 4.6 2.5 5.3 5.3 0 0 1 3.8 3.4 5.4 5.4 0 0 1-.8 5.2 5.3 5.3 0 0 1-1.6 4.9 5.4 5.4 0 0 1-5.1.9 5.4 5.4 0 0 1-4.5 2.3 5.4 5.4 0 0 1-4.8-2.7 5.3 5.3 0 0 1-3.7-3.4 5.4 5.4 0 0 1 .8-5.2 5.3 5.3 0 0 1 1.6-4.9 5.4 5.4 0 0 1 5.1-.9A5.4 5.4 0 0 1 12 2.4Zm0 3.1-3.4 2v3.1L12 8.6l3.4 2V7.5L12 5.5Zm-5.7 4L3 12.1l3.3 5.8 3.4-2-3.4-2v-2.4Zm11.4 0-3.4 2v2l3.4 2 3.3-5.7-3.3-2.4ZM8.6 15.2l-3.4 2 3.4 2h3.3v-4l-3.3-2v2Zm6.8 0-3.4 2v4h3.3l3.4-2-3.3-4Z" />,
  ),
  claude: makeIcon(
    <path d="M12 2.2 13.6 8l5.8-2.4-3.9 5.1 5.6 2.6-6.1.8 1.6 5.9-4.6-4-4.6 4 1.6-5.9-6.1-.8 5.6-2.6L4.6 5.6 10.4 8 12 2.2Z" />,
  ),
  gemini: makeIcon(
    <path d="M12 2c0 5 5 8 10 8-5 0-10 3-10 8 0-5-5-8-10-8 5 0 10-3 10-8Z" />,
  ),
}

/** Match rules, most specific first: each rule holds host fragments. */
const BRAND_MATCHES = [
  { id: 'gmail', fragments: ['mail.google.com', 'gmail'] },
  { id: 'youtube', fragments: ['youtube.com', 'youtu.be'] },
  { id: 'drive', fragments: ['drive.google.com'] },
  { id: 'calendar', fragments: ['calendar.google.com'] },
  { id: 'maps', fragments: ['maps.google.com', 'google.com/maps'] },
  { id: 'meet', fragments: ['meet.google.com'] },
  { id: 'photos', fragments: ['photos.google.com'] },
  { id: 'translate', fragments: ['translate.google.com'] },
  { id: 'keep', fragments: ['keep.google.com'] },
  { id: 'docs', fragments: ['docs.google.com'] },
  { id: 'gemini', fragments: ['gemini.google.com', 'bard.google.com'] },
  { id: 'github', fragments: ['github.com'] },
  { id: 'wikipedia', fragments: ['wikipedia.org'] },
  { id: 'spotify', fragments: ['spotify.com'] },
  { id: 'chatgpt', fragments: ['chatgpt.com', 'openai.com'] },
  { id: 'claude', fragments: ['claude.ai', 'anthropic.com'] },
]

/**
 * Returns a monochrome brand icon component for a URL or an app name.
 * @param {string} urlOrName - a full URL or a plain name such as "Gmail"
 * @returns {((props: object) => JSX.Element) | null}
 */
export function getBrandIcon(urlOrName) {
  if (typeof urlOrName !== 'string' || !urlOrName.trim()) return null

  const value = urlOrName.trim().toLowerCase()
  const match = BRAND_MATCHES.find(
    (rule) =>
      rule.id === value || rule.fragments.some((fragment) => value.includes(fragment)),
  )

  return match ? ICONS[match.id] ?? null : null
}

export default getBrandIcon
