import { useEffect, useState } from 'react'
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  MapPin,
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

export default function WeatherBar() {
  const [weather, setWeather] = useState(null)
  const [message, setMessage] = useState(() =>
    typeof navigator !== 'undefined' && navigator.geolocation
      ? 'Finding local weather…'
      : 'Location is unavailable in this browser',
  )

  useEffect(() => {
    let isActive = true
    const controller = new AbortController()

    if (!navigator.geolocation) return undefined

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
          if (!response.ok) throw new Error(`Weather request failed: ${response.status}`)

          const data = await response.json()
          if (typeof data.current?.temperature_2m !== 'number') {
            throw new Error('Weather response did not include current conditions')
          }

          if (isActive) {
            setWeather({
              temperature: Math.round(data.current.temperature_2m),
              ...getWeatherDetails(data.current.weather_code),
            })
          }
        } catch {
          if (isActive && !controller.signal.aborted) {
            setMessage('Weather is currently unavailable')
          }
        }
      },
      (error) => {
        if (!isActive) return
        setMessage(
          error.code === error.PERMISSION_DENIED
            ? 'Allow location access for local weather'
            : 'Local weather is unavailable',
        )
      },
      { enableHighAccuracy: false, maximumAge: 600000, timeout: 10000 },
    )

    return () => {
      isActive = false
      controller.abort()
    }
  }, [])

  const Icon = weather?.Icon ?? MapPin

  return (
    <div
      aria-live="polite"
      className="mx-auto mt-5 flex min-h-9 w-fit items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 backdrop-blur-sm"
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {weather ? (
        <span>
          {weather.description}
          <span className="mx-2 text-white/30">·</span>
          {weather.temperature}°C
        </span>
      ) : (
        <span>{message}</span>
      )}
    </div>
  )
}
