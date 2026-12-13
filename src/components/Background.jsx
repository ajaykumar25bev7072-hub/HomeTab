import { useEffect, useState } from 'react'
import { DEFAULT_GRADIENT } from '../constants/background.js'
import { getWallpaper } from '../utils/wallpaperDB.js'

/**
 * Full-screen background layer.
 *
 * Resolution order:
 * 1. Wallpaper stored in IndexedDB (uploaded image, already resized).
 * 2. A URL typed into settings.
 * 3. The selected gradient preset.
 *
 * The object URL for the stored blob is revoked on unmount and whenever it is
 * replaced, so the blob is not kept alive in memory.
 *
 * @param {object} props
 * @param {string} [props.image] - image URL from settings
 * @param {string} [props.gradient] - CSS gradient for the preset
 * @param {number} [props.revision] - changes when the stored wallpaper changes
 */
export default function Background({ image = '', gradient = DEFAULT_GRADIENT, revision = 0 }) {
  const [wallpaperUrl, setWallpaperUrl] = useState('')

  useEffect(() => {
    let objectUrl = ''
    let cancelled = false

    const loadWallpaper = async () => {
      try {
        const blob = await getWallpaper()
        if (cancelled) return

        if (blob) {
          objectUrl = URL.createObjectURL(blob)
          setWallpaperUrl(objectUrl)
        } else {
          setWallpaperUrl('')
        }
      } catch {
        // IndexedDB unavailable or blocked: fall back to URL/gradient.
      }
    }

    loadWallpaper()

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [revision])

  const hasWallpaper = wallpaperUrl.length > 0
  const hasImage = typeof image === 'string' && image.trim().length > 0

  let style
  if (hasWallpaper) {
    style = {
      backgroundImage: `url("${wallpaperUrl}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    }
  } else if (hasImage) {
    style = {
      backgroundImage: `url("${image.trim()}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    }
  } else {
    style = { backgroundImage: gradient, backgroundSize: 'cover', backgroundRepeat: 'no-repeat' }
  }

  return (
    <div
      aria-hidden="true"
      style={style}
      className="absolute inset-0 z-0 bg-gray-950 transition-[background-image] duration-500 ease-out"
    >
      {/* Soft vignette keeps text readable on bright wallpapers without any blur. */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/0 to-black/45" />
    </div>
  )
}
