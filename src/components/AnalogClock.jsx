import { useEffect, useState } from 'react'

/**
 * AnalogClock — pure SVG, no libraries.
 *
 * Styling follows the Material You surface tokens, so the face stays readable in
 * both themes: a tonal surface container, ticks in on-surface-variant, and bold
 * hands in the primary colour.
 *
 * The hands sweep smoothly (no ticking, no layout shift): angles are derived
 * from a requestAnimationFrame loop that recomputes fractions of a second, so
 * the minute/hour hands drift continuously with the seconds. All geometry is
 * drawn inside a fixed 200×200 viewBox, so re-renders never change the layout.
 */

const FACE =
  'bg-[color-mix(in_srgb,var(--md-surface-container)_90%,transparent)] border border-[color-mix(in_srgb,var(--md-on-surface)_12%,transparent)] rounded-[28px] p-6'

// Bearings of the hand lines, drawn pointing at 12 from the (100, 100) center.
const HOUR_HAND = { x1: 100, y1: 112, x2: 100, y2: 62 }
const MINUTE_HAND = { x1: 100, y1: 112, x2: 100, y2: 46 }
const SECOND_HAND = { x1: 100, y1: 122, x2: 100, y2: 32 }

const HOUR_TICKS = Array.from({ length: 12 }, (_, i) => i * 30)
const MINUTE_TICKS = Array.from({ length: 60 }, (_, i) => i * 6).filter((a) => a % 30 !== 0)

// Numerals only at the quarter points, matching the minimalist aesthetic.
const NUMERALS = [
  { label: '12', x: 100, y: 37 },
  { label: '3', x: 163, y: 100 },
  { label: '6', x: 100, y: 163 },
  { label: '9', x: 37, y: 100 },
]

/**
 * Continuous hand angles in degrees, from sub-second precision so the sweep is
 * perfectly smooth and always in sync with the real clock.
 */
function getHandAngles(date = new Date()) {
  const ms = date.getMilliseconds()
  const seconds = date.getSeconds() + ms / 1000
  const minutes = date.getMinutes() + seconds / 60
  const hours = (date.getHours() % 12) + minutes / 60

  return {
    hour: hours * 30,
    minute: minutes * 6,
    second: seconds * 6,
  }
}

export default function AnalogClock() {
  const [angles, setAngles] = useState(getHandAngles)

  // rAF updates ~60×/s and pauses automatically while the tab is hidden.
  useEffect(() => {
    let frameId = 0

    const tick = () => {
      setAngles(getHandAngles())
      frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [])

  return (
    <div className={`${FACE} flex items-center justify-center shadow-2xl select-none`}>
      <svg
        viewBox="0 0 200 200"
        className="w-44 sm:w-48 drop-shadow-lg"
        aria-hidden="true"
        focusable="false"
      >
        {/* Face */}
        <circle cx="100" cy="100" r="90" className="fill-[var(--md-surface-container)]" />
        <circle
          cx="100"
          cy="100"
          r="90"
          className="fill-none stroke-[var(--md-on-surface-variant)] opacity-25"
          strokeWidth="1.5"
        />

        {/* Minute + hour tick marks */}
        {MINUTE_TICKS.map((angle) => (
          <line
            key={`min-${angle}`}
            x1="100"
            y1="17"
            x2="100"
            y2="23"
            transform={`rotate(${angle} 100 100)`}
            className="stroke-[var(--md-on-surface-variant)] opacity-50"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
        {HOUR_TICKS.map((angle) => (
          <line
            key={`hour-${angle}`}
            x1="100"
            y1="16"
            x2="100"
            y2="27"
            transform={`rotate(${angle} 100 100)`}
            className="stroke-[var(--md-on-surface-variant)]"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}

        {/* Quarter-point numerals */}
        {NUMERALS.map(({ label, x, y }) => (
          <text
            key={label}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="13"
            className="fill-[var(--md-on-surface-variant)] font-medium"
          >
            {label}
          </text>
        ))}

        {/* Hands — rotated about the clock center, in order: hour, minute, second */}
        <line
          {...HOUR_HAND}
          transform={`rotate(${angles.hour} 100 100)`}
          className="stroke-[var(--md-primary)]"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <line
          {...MINUTE_HAND}
          transform={`rotate(${angles.minute} 100 100)`}
          className="stroke-[var(--md-primary)]"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Second hand stays thin so it stands apart from the two bold hands */}
        <line
          {...SECOND_HAND}
          transform={`rotate(${angles.second} 100 100)`}
          className="stroke-[var(--md-primary)] opacity-60"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Hub caps */}
        <circle cx="100" cy="100" r="5" className="fill-[var(--md-primary)]" />
        <circle cx="100" cy="100" r="2" className="fill-[var(--md-surface-container-high)]" />
      </svg>
    </div>
  )
}
