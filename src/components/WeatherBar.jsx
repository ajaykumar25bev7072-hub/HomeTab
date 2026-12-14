import { useEffect, useState } from 'react'
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from 'lucide-react'

function getWeatherDetails(code) {
  if (code === 0) return { description: 'Clear sky', Icon: Sun }
  if (code === 1) return { description: 'Mostly clear', Icon: Sun }
  if (code === 2) return { description: 'Partly cloudy', Icon: CloudSun }
  if (code === 3) return { description: 'Overcast', Icon: Cloud }
  if (code === 45 || code === 48) return { description: 'Foggy', Icon: CloudFog }
  if ([51, 53, 55, 56, 57].includes(code)) {
    return { description: 'Drizzle', Icon: CloudDrizzle }
  }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { description: 'Rain', Icon: CloudRain }
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { description: 'Snow', Icon: CloudSnow }
  }
  if ([95, 96, 99].includes(code)) {
    return { description: 'Thunderstorms', Icon: CloudLightning }
  }
  return { description: 'Current weather', Icon: Cloud }
}

/**
 * Local weather pill.
 *
 * It renders nothing until a real temperature is ready. Loading, a blocked
 * location and an offline network all stay silent, so the page never shows a
 * broken placeholder or a question mark.
 */
export default function WeatherBar() {
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    let isActive = true
    const controller = new AbortController()

    if (typeof navigator === 'undefined' || !navigator.geolocation) return undefined

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const params = new URLSearchParams({
            latitude: String(coords.latitude),
            longitude: String(coords.longitude),
            current: 'temperature_2m,weather_code',
          })
          const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?${params}`,
            { signal: controller.signal },
          )
          if (!response.ok) return

          const data = await response.json()
          const temperature = data?.current?.temperature_2m
          if (typeof temperature !== 'number' || !Number.isFinite(temperature)) return

          if (isActive) {
            setWeather({
              temperature: Math.round(temperature),
              ...getWeatherDetails(data.current.weather_code),
            })
          }
        } catch {
          // Offline or a blocked request: stay hidden.
        }
      },
      () => {
        // Permission denied or no fix: stay hidden.
      },
      { enableHighAccuracy: false, maximumAge: 600000, timeout: 10000 },
    )

    return () => {
      isActive = false
      controller.abort()
    }
  }, [])

  if (!weather) return null

  const { Icon, description, temperature } = weather

  return (
    <div
      aria-live="polite"
      className="m3-glass mx-auto mt-5 flex min-h-9 w-fit items-center justify-center gap-2 rounded-full px-4 py-2 text-sm text-[var(--md-on-surface-variant)]"
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>
        {description}
        <span className="mx-2 text-[color-mix(in_srgb,var(--md-on-surface-variant)_60%,transparent)]">
          ·
        </span>
        {temperature}°C
      </span>
    </div>
  )
}
