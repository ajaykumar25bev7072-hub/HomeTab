import { useEffect, useState } from 'react'
import { DEFAULT_GRADIENT } from '../constants/background.js'
import { getWallpaper } from '../utils/wallpaperDB.js'

/**
 * Full-screen background layer.
 *
 * Uploaded wallpapers take precedence over a URL image, followed by the
 * selected gradient preset.
 */
export default function Background({
  image = '',
  gradient = DEFAULT_GRADIENT,
  revision = 0,
  onImageError,
  onImageLoad,
}) {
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
        }
      } catch {
        // Fall back to the URL image or gradient if IndexedDB is unavailable.
      }
    }

    loadWallpaper()

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [revision])

  const hasImage = typeof image === 'string' && image.trim().length > 0
  const imageSource = wallpaperUrl || (hasImage ? image.trim() : '')

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 bg-gray-950 transition-[background-image] duration-500 ease-out"
    >
      {imageSource ? (
        <img
          src={imageSource}
          alt=""
          onLoad={wallpaperUrl ? undefined : onImageLoad}
          onError={wallpaperUrl ? undefined : onImageError}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0 bg-cover bg-no-repeat"
          style={{ backgroundImage: gradient }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/0 to-black/45" />
    </div>
  )
}
