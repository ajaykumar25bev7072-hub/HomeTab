/** Shared wallpaper constants for HomeTab. */

/** Default wallpaper: a deep slate → indigo gradient. */
export const DEFAULT_GRADIENT = 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)'

/** Preset wallpaper swatches. Each carries its own gradient so a "solid" color still feels premium. */
export const BACKGROUND_PRESETS = [
  {
    label: 'Dark Blue',
    color: '#0f172a',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
  },
  {
    label: 'Purple',
    color: '#4c1d95',
    gradient: 'linear-gradient(135deg, #4c1d95 0%, #1e1b4b 100%)',
  },
  {
    label: 'Black',
    color: '#000000',
    gradient: 'linear-gradient(135deg, #000000 0%, #0f172a 100%)',
  },
]
