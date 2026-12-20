/** Shared wallpaper constants for HomeTab. */

/** Live shader used on a fresh install. */
export const DEFAULT_SHADER = 'aurora'

/**
 * Background options shown in Settings.
 * The first three are live React Bits shaders. `solid` is the plain fallback.
 * Each id has a matching `.ui-shader-preview-<id>` class in `src/index.css`.
 */
export const SHADER_OPTIONS = [
  { id: 'aurora', label: 'Aurora' },
  { id: 'galaxy', label: 'Galaxy' },
  { id: 'neon', label: 'Neon Glyphs' },
  { id: 'solid', label: 'Solid / None' },
]

/** Every valid value for the `animatedBg` setting. */
export const SHADER_IDS = SHADER_OPTIONS.map((option) => option.id)
