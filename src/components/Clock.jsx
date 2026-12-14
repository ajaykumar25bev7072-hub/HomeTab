<<<<<<< Updated upstream
import { useEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import AnalogClock from './AnalogClock.jsx'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
=======
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import WeatherBar from './WeatherBar.jsx'
>>>>>>> Stashed changes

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
 */
export default function Clock({ format = '24h', style = 'digital' }) {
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

  const { time, meridiem, date } = useMemo(() => {
    const hours24 = now.getHours()
    const hours = is24Hour ? hours24 : hours24 % 12 || 12

    return {
      time: `${String(hours).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      meridiem: is24Hour ? '' : hours24 >= 12 ? 'PM' : 'AM',
      date: now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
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
        clampPosition(origin.x + moveEvent.clientX - startX, origin.y + moveEvent.clientY - startY, cardRef.current),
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

  return (
    <div
      ref={cardRef}
      onMouseDown={startDrag}
      style={{ transform: `translate(${safeX}px, ${safeY}px)` }}
      className="relative cursor-grab bg-white/5 border border-white/10 rounded-3xl p-6 px-10 sm:px-14 shadow-2xl text-white font-light text-center select-none backdrop-blur-sm active:cursor-grabbing"
    >
      <button
        type="button"
        onMouseDown={(event) => event.stopPropagation()}
        onClick={resetPosition}
        aria-label="Reset clock position"
        title="Reset position"
        className="absolute right-3 top-3 rounded-full p-1.5 text-white/40 transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--accent-primary)_8%,var(--glass-bg))] hover:text-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
      >
        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
      </button>

      <p className="text-xs sm:text-sm font-light uppercase tracking-[0.4em] text-white/60">
        {getGreeting(now.getHours())}
      </p>

      {isAnalog ? (
        <div className="mt-4 flex justify-center">
          <AnalogClock />
        </div>
      ) : (
        <div className="mt-3 flex items-start justify-center">
          <time className="text-7xl sm:text-8xl font-light tracking-tight tabular-nums text-white">
            {time}
          </time>
          {meridiem && (
            <span className="ml-2 mt-1 sm:mt-2 text-xl sm:text-2xl font-light text-white/60">
              {meridiem}
            </span>
          )}
        </div>
      )}

      <p className="mt-4 text-lg opacity-70">{date}</p>
<<<<<<< Updated upstream
    </div>
=======

      <WeatherBar />
    </motion.div>
>>>>>>> Stashed changes
  )
}
