/**
 * Glass surface helper for HomeTab widgets.
 *
 * The theme surface carries the base colour so text stays readable over any
 * wallpaper. The transparency setting mixes white on top of that, so 100% is
 * solid white and 0% is a clear theme surface.
 */

/**
 * Returns a CSS colour for a glass background.
 * @param {number} [percent] - 0 to 100 from the transparency setting
 * @returns {string} a color-mix() value that works in both themes
 */
export function glassSurface(percent = 10) {
  const value = Math.min(100, Math.max(0, Number(percent) || 0))
  // The surface keeps most of the weight, so bright wallpapers never wash the text out.
  const surface = Math.round((100 - value) * 0.8)

  return `color-mix(in srgb, var(--md-surface-container) ${surface}%, rgba(var(--glass-rgb), 1) ${value}%)`
}

export default glassSurface
