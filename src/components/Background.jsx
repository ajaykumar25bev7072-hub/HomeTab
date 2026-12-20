import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { DEFAULT_SHADER, SHADER_IDS } from '../constants/background.js'
import { getWallpaper } from '../utils/wallpaperDB.js'

const Aurora = lazy(() => import('./backgrounds/Aurora.jsx'))
const Galaxy = lazy(() => import('./backgrounds/Galaxy.jsx'))
const NeonGlyphs = lazy(() => import('./backgrounds/NeonGlyphs.jsx'))

/**
 * Full-screen background layer.
 *
 * Priority order:
 * 1. Uploaded wallpaper in IndexedDB
 * 2. Direct image URL
 * 3. Selected live shader (Aurora by default)
 *
 * The shader color follows the user's accent color. A fixed contrast scrim
 * sits above the wallpaper so text stays readable on bright images.
 */
export default function Background({
  image = '',
  animatedBg = DEFAULT_SHADER,
  accentColor = '#3b82f6',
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
        // Fall back to the URL image or shader if IndexedDB is unavailable.
      }
    }

    loadWallpaper()

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [revision])

  const safeShader = SHADER_IDS.includes(animatedBg) ? animatedBg : DEFAULT_SHADER
  // Deep violet outer stops with the accent as the center stop.
  const auroraColors = useMemo(
    () => ['#5227FF', accentColor, '#5227FF'],
    [accentColor],
  )

  const hasImage = typeof image === 'string' && image.trim().length > 0
  const imageSource = wallpaperUrl || (hasImage ? image.trim() : '')

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 overflow-hidden bg-[#030712] transition-[background-image] duration-500 ease-out"
    >
      {imageSource ? (
        <img
          src={imageSource}
          alt=""
          onLoad={wallpaperUrl ? undefined : onImageLoad}
          onError={wallpaperUrl ? undefined : onImageError}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : safeShader === 'solid' ? (
        <div className="ui-wallpaper-fallback absolute inset-0" />
      ) : (
        <Suspense fallback={<div className="ui-wallpaper-fallback absolute inset-0" />}>
          {safeShader === 'aurora' && <Aurora colorStops={auroraColors} />}
          {safeShader === 'galaxy' && <Galaxy color={accentColor} />}
          {safeShader === 'neon' && <NeonGlyphs color={accentColor} />}
        </Suspense>
      )}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.12)_0%,rgba(0,0,0,0.52)_100%)]" />
    </div>
  )
}
