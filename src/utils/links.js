/**
 * Shared link helpers for the reusable links system (LinkCard-based widgets).
 * Kept in a plain module so component files stay fast-refresh friendly.
 */

/**
 * Sanitizes a link URL before it renders anywhere.
 * Returns a clean URL, or null when the link must be skipped:
 * - non-strings / blank strings are rejected
 * - `javascript:` (any casing) is rejected outright
 * - anything without a protocol gets `https://` prepended
 */
/**
 * Returns the plain hostname of a URL, or '' when the URL cannot be parsed.
 * The favicon badge and the link captions share this one helper.
 */
export function getHostname(rawUrl) {
  if (typeof rawUrl !== 'string') return ''

  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

export function sanitizeLinkUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return null

  const value = rawUrl.trim()
  if (!value) return null
  if (/^javascript:/i.test(value)) return null
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) return value

  return `https://${value}`
}
