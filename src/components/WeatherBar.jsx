import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  CloudSunRain,
  Haze,
  Loader2,
  LocateFixed,
  Sun,
  SunSnow,
  Wind,
} from 'lucide-react'

/** Used when the browser gives no location. Hyderabad, India. */
const DEFAULT_PLACE = { name: 'Hyderabad', latitude: 17.385, longitude: 78.4867 }

const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast'

const PILL =
  'm3-glass mx-auto mt-5 flex min-h-9 w-fit items-center justify-center gap-2 rounded-full px-4 py-2 text-sm text-[var(--md-on-surface-variant)]'

const PILL_BUTTON =
  'm3-glass mx-auto mt-5 flex min-h-9 w-fit items-center justify-center gap-2 rounded-full px-4 py-2 text-sm text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]'

/** Maps an Open-Meteo weather code to a label and an icon. */
function getWeatherDetails(code) {
  if (code === 0) return { description: 'Clear sky', Icon: Sun }
  if (code === 1) return { description: 'Mostly clear', Icon: Sun }
  if (code === 2) return { description: 'Partly cloudy', Icon: CloudSun }
  if (code === 3) return { description: 'Overcast', Icon: Cloud }
  if (code === 45) return { description: 'Foggy', Icon: CloudFog }
  if (code === 48) return { description: 'Rime fog', Icon: Haze }
  if ([51, 53, 55, 56, 57].includes(code)) {
    return { description: 'Drizzle', Icon: CloudDrizzle }
  }
  if ([61, 63, 65, 80, 81, 82].includes(code)) {
    return { description: 'Rain', Icon: CloudRain }
  }
  if ([66, 67].includes(code)) {
    return { description: 'Freezing rain', Icon: CloudSunRain }
  }
  if ([71, 73, 77, 85, 86].includes(code)) {
    return { description: 'Snow', Icon: CloudSnow }
  }
  if (code === 75) return { description: 'Heavy snow', Icon: SunSnow }
  if (code === 95) return { description: 'Thunderstorms', Icon: CloudLightning }
  if ([96, 99].includes(code)) {
    return { description: 'Hailstorm', Icon: CloudHail }
  }
  return { description: 'Current weather', Icon: Wind }
}

/** Fetches the current temperature for a point. Throws on any bad answer. */
async function requestWeather(latitude, longitude, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
  })

  const response = await fetch(`${OPEN_METEO_URL}?${params}`, { signal })
  if (!response.ok) throw new Error('Weather request failed')

  const data = await response.json()
  const temperature = data?.current?.temperature_2m
  if (typeof temperature !== 'number' || !Number.isFinite(temperature)) {
    throw new Error('Weather data is not valid')
  }

  return {
    temperature: Math.round(temperature),
    ...getWeatherDetails(data.current.weather_code),
  }
}

/**
 * Weather pill under the clock.
 *
 * It is never invisible:
 * - Location already allowed: it loads the weather at once.
 * - Location not allowed yet: it shows an "Enable Weather" pill. A click asks
 *   for the location.
 * - Location denied, blocked or failed: the same click loads a default city,
 *   so the pill always ends up with a real temperature.
 *
 * @param {object} [props]
 * @param {{ name: string, latitude: number, longitude: number }} [props.fallbackPlace]
 */
export default function WeatherBar({ fallbackPlace = DEFAULT_PLACE }) {
  const [weather, setWeather] = useState(null)
  const [status, setStatus] = useState('idle') // 'idle' | 'locating' | 'loading' | 'error'
  const isActiveRef = useRef(true)
  const controllerRef = useRef(null)

  const loadWeather = useCallback(async (latitude, longitude, label) => {
    controllerRef.current?.abort()

    const controller = new AbortController()
    controllerRef.current = controller
    setStatus('loading')

    try {
      const next = await requestWeather(latitude, longitude, controller.signal)
      if (!isActiveRef.current) return

      setWeather({ ...next, label: label ?? '' })
      setStatus('idle')
    } catch (error) {
      if (!isActiveRef.current || error?.name === 'AbortError') return
      setStatus('error')
    }
  }, [])

  const loadDefaultPlace = useCallback(() => {
    loadWeather(fallbackPlace.latitude, fallbackPlace.longitude, fallbackPlace.name)
  }, [fallbackPlace.latitude, fallbackPlace.longitude, fallbackPlace.name, loadWeather])

  const loadFromDevice = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      loadDefaultPlace()
      return
    }

    setStatus('locating')

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!isActiveRef.current) return
        loadWeather(coords.latitude, coords.longitude, '')
      },
      () => {
        // Denied, blocked or timed out: use the default city instead.
        if (!isActiveRef.current) return
        loadDefaultPlace()
      },
      { enableHighAccuracy: false, maximumAge: 600000, timeout: 10000 },
    )
  }, [loadDefaultPlace, loadWeather])

  // Load at once only when the browser already holds permission.
  // Otherwise the pill waits for a click, so no prompt appears on page load.
  useEffect(() => {
    isActiveRef.current = true

    if (typeof navigator === 'undefined' || !navigator.geolocation) return undefined

    const permissions = navigator.permissions
    if (!permissions || typeof permissions.query !== 'function') return undefined

    let ignore = false

    permissions
      .query({ name: 'geolocation' })
      .then((result) => {
        if (!ignore && isActiveRef.current && result.state === 'granted') loadFromDevice()
      })
      .catch(() => {
        // A browser without this query shows the button instead.
      })

    return () => {
      ignore = true
    }
  }, [loadFromDevice])

  // Stop network work when the pill leaves the page.
  useEffect(() => {
    return () => {
      isActiveRef.current = false
      controllerRef.current?.abort()
    }
  }, [])

  const handleEnable = () => {
    loadFromDevice()
  }

  const handleRetry = () => {
    loadDefaultPlace()
  }

  if (weather) {
    const { Icon, description, temperature, label } = weather

    return (
      <div aria-live="polite" className={PILL}>
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          {label && (
            <>
              {label}
              <span className="mx-2 text-[color-mix(in_srgb,var(--md-on-surface-variant)_60%,transparent)]">
                ·
              </span>
            </>
          )}
          {description}
          <span className="mx-2 text-[color-mix(in_srgb,var(--md-on-surface-variant)_60%,transparent)]">
            ·
          </span>
          {temperature}°C
        </span>
      </div>
    )
  }

  if (status === 'locating' || status === 'loading') {
    return (
      <div aria-live="polite" className={PILL}>
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        <span>{status === 'locating' ? 'Finding location…' : 'Loading weather…'}</span>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <button type="button" onClick={handleRetry} aria-label="Try the weather again" className={PILL_BUTTON}>
        <Cloud className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Weather offline · Retry</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleEnable}
      aria-label="Enable weather for your location"
      title="Enable weather"
      className={PILL_BUTTON}
    >
      <LocateFixed className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Enable Weather</span>
    </button>
  )
}
