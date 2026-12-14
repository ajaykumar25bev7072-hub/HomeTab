import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import AnalogClock from './AnalogClock.jsx'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import WeatherBar from './WeatherBar.jsx'
import { glassSurface } from '../utils/glass.js'

/**
 * Greeting windows per PRD §4.2:
 * Morning 05–11, Afternoon 12–16, Evening 17–20, Night 21–04.
 */
function getGreeting(hour) {
  if (hour >= 21 || hour < 5) return 'Good Night'
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

function clampPosition(x, y, element) {
  const bounds = element.getBoundingClientRect()
  const maxX = Math.max(0, (window.innerWidth - bounds.width) / 2)
  const maxY = Math.max(0, (window.innerHeight - bounds.height) / 2)

  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(maxY, Math.max(-maxY, y)),
  }
}

/**
 * @param {object} props
 * @param {'12h' | '24h'} props.format
 * @param {'digital' | 'analog'} props.style
 * @param {boolean} [props.showSeconds] - shows the seconds pill when true
 * @param {number} [props.glassOpacity] - 0 to 100 percent
 */
export default function Clock({
  format = '24h',
  style = 'digital',
  showSeconds = false,
  glassOpacity = 10,
}) {
  const [now, setNow] = useState(() => new Date())
  const [position, setPosition] = useLocalStorage('clockPosition', { x: 0, y: 0 })
  const dragRef = useRef(null)
  const cardRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const is24Hour = format === '24h'
  const isAnalog = style === 'analog'

  const { hoursText, minutesText, secondsText, meridiem, date } = useMemo(() => {
    const hours24 = now.getHours()
    const hours = is24Hour ? hours24 : hours24 % 12 || 12

    return {
      hoursText: String(hours).padStart(2, '0'),
      minutesText: String(now.getMinutes()).padStart(2, '0'),
      secondsText: String(now.getSeconds()).padStart(2, '0'),
      meridiem: is24Hour ? '' : hours24 >= 12 ? 'PM' : 'AM',
      date: now.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
    }
  }, [now, is24Hour])

  const startDrag = (event) => {
    if (event.button !== 0 || event.target.closest('button, a, input, select')) return
    event.preventDefault()

    const startPosition = {
      x: Number(position?.x) || 0,
      y: Number(position?.y) || 0,
    }
    dragRef.current = { startX: event.clientX, startY: event.clientY, startPosition }

    const onMouseMove = (moveEvent) => {
      if (!dragRef.current || !cardRef.current) return
      const { startX, startY, startPosition: origin } = dragRef.current
      setPosition(
        clampPosition(
          origin.x + moveEvent.clientX - startX,
          origin.y + moveEvent.clientY - startY,
          cardRef.current,
        ),
      )
    }

    const onMouseUp = () => {
      dragRef.current = null
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }

  const resetPosition = (event) => {
    event.stopPropagation()
    setPosition({ x: 0, y: 0 })
  }

  const safeX = Number.isFinite(Number(position?.x)) ? Number(position.x) : 0
  const safeY = Number.isFinite(Number(position?.y)) ? Number(position.y) : 0

  // Same glass recipe as the other cards, so the transparency slider works here too.
  const glassStyle = {
    backgroundColor: glassSurface(glassOpacity),
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
  }

  return (
    <div
      ref={cardRef}
      onMouseDown={startDrag}
      style={{
        ...glassStyle,
        transform: `translate(${safeX}px, ${safeY}px)`,
      }}
      className="relative cursor-grab rounded-[28px] border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] px-8 py-6 text-center text-[var(--md-on-surface)] select-none active:cursor-grabbing sm:px-12"
    >
      <button
        type="button"
        onMouseDown={(event) => event.stopPropagation()}
        onClick={resetPosition}
        aria-label="Reset clock position"
        title="Reset position"
        className="absolute right-3 top-3 rounded-full p-1.5 text-[var(--md-on-surface-variant)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--md-primary)_8%,transparent)] hover:text-[var(--md-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
      >
        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
      </button>

      <p className="text-xs font-normal uppercase tracking-[0.2em] text-[var(--md-on-surface-variant)]">
        {getGreeting(now.getHours())}
      </p>

      {isAnalog ? (
        <>
          <div className="mt-3 flex justify-center">
            <span className="rounded-full bg-[var(--md-primary-container)] px-4 py-1 text-xs font-semibold text-[var(--md-on-primary-container)]">
              {date}
            </span>
          </div>
          <div className="mt-4 flex justify-center">
            <AnalogClock />
          </div>
        </>
      ) : (
        <>
          {/* Top: tonal date pill. */}
          <div className="mt-3 flex justify-center">
            <span className="rounded-full bg-[var(--md-primary-container)] px-4 py-1 text-xs font-semibold text-[var(--md-on-primary-container)]">
              {date}
            </span>
          </div>

          {/* Middle: tonal time, hours on primary, minutes on surface. */}
          <div className="mt-3 flex items-start justify-center">
            <time
              dateTime={`${hoursText}:${minutesText}`}
              className="flex items-start font-['Google_Sans_Flex'] text-7xl font-bold leading-none tracking-tighter tabular-nums lg:text-8xl"
            >
              <span className="text-[var(--md-primary)]">{hoursText}</span>
              <motion.span
                aria-hidden="true"
                className="px-0.5 text-[var(--md-on-surface-variant)]"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                :
              </motion.span>
              <span className="text-[var(--md-on-surface)]">{minutesText}</span>
            </time>

            {meridiem && (
              <span className="ml-2 mt-2 text-xl font-semibold text-[var(--md-on-surface-variant)] lg:text-2xl">
                {meridiem}
              </span>
            )}
          </div>

          {/* Bottom: seconds pill, only when the setting is on. */}
          {showSeconds && (
            <div className="mt-4 flex justify-center">
              <span className="rounded-full bg-[var(--md-surface-container-high)] px-3 py-1 font-mono text-xs text-[var(--md-on-surface-variant)] tabular-nums">
                {secondsText} sec
              </span>
            </div>
          )}
        </>
      )}
      <WeatherBar />
    </div>
  )
}
