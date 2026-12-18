/** Shared wallpaper constants for HomeTab. */

/** Solid fallback: a deep slate → indigo gradient. */
export const DEFAULT_GRADIENT = 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)'

/** Live shader used on a fresh install. */
export const DEFAULT_SHADER = 'aurora'

/**
 * Background options shown in Settings.
 * The first three are live React Bits shaders. `solid` is the plain fallback.
 */
export const SHADER_OPTIONS = [
  {
    id: 'aurora',
    label: 'Aurora',
    preview:
      'radial-gradient(120% 80% at 20% 20%, #38bdf8 0%, transparent 55%), radial-gradient(120% 90% at 80% 30%, #3b82f6 0%, transparent 60%), linear-gradient(160deg, #0b1220 0%, #0f172a 100%)',
  },
  {
    id: 'galaxy',
    label: 'Galaxy',
    preview:
      'radial-gradient(circle at 35% 40%, #a78bfa 0%, transparent 45%), radial-gradient(circle at 75% 65%, #3b82f6 0%, transparent 55%), linear-gradient(160deg, #05060f 0%, #0b1026 100%)',
  },
  {
    id: 'neon',
    label: 'Neon Glyphs',
    preview:
      'radial-gradient(circle at 30% 30%, #22d3ee 0%, transparent 40%), radial-gradient(circle at 70% 70%, #ec4899 0%, transparent 45%), linear-gradient(160deg, #07070f 0%, #101020 100%)',
  },
  {
    id: 'solid',
    label: 'Solid / None',
    preview: DEFAULT_GRADIENT,
  },
]

/** Every valid value for the `animatedBg` setting. */
export const SHADER_IDS = SHADER_OPTIONS.map((option) => option.id)
