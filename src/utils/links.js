/**
 * Shared link helpers for the reusable links system (LinkCard-based widgets).
 * Kept in a plain module so component files stay fast-refresh friendly.
 */

const SAFE_PROTOCOLS = new Set(['http:', 'https:'])

/** Removes ASCII control characters (0x00-0x1F and 0x7F) from a string. */
function stripControlChars(value) {
  let result = ''
  for (const character of value) {
    const code = character.codePointAt(0)
    if (code <= 0x1f || code === 0x7f) continue
    result += character
  }
  return result
}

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

/**
 * Sanitizes a link URL before it renders or navigates anywhere.
 * Returns a clean URL string, or null when the input is not usable:
 * - non-strings, blank strings and unparsable URLs are rejected
 * - control characters are stripped first
 * - `javascript:`, `data:`, `vbscript:` and other non-http(s) schemes are rejected
 * - a value without a scheme gets `https://` prepended
 */
export function sanitizeLinkUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return null

  const value = stripControlChars(rawUrl).trim()
  if (!value) return null

  // Reject dangerous schemes even when they are written with mixed case.
  if (/^(javascript|data|vbscript):/i.test(value)) return null

  // Explicit scheme with "://": only http and https are allowed.
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(value)) {
    try {
      const parsed = new URL(value)
      if (!SAFE_PROTOCOLS.has(parsed.protocol) || !parsed.hostname) return null
      return parsed.href
    } catch {
      return null
    }
  }

  // Other schemes such as mailto:, file: or blob: are rejected.
  // A bare `host:port` (for example localhost:3000) is not a scheme.
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:(?!\d)/.test(value)) return null

  // Protocol-relative input keeps its host and uses https.
  const candidate = value.startsWith('//') ? `https:${value}` : `https://${value}`

  try {
    const parsed = new URL(candidate)
    if (!SAFE_PROTOCOLS.has(parsed.protocol) || !parsed.hostname) return null
    return parsed.href
  } catch {
    return null
  }
}
