import { useEffect, useState } from 'react'

/**
 * AnalogClock — pure SVG, no libraries.
 *
 * Flagship Pixel Material You look: a 12-lobe scalloped flower silhouette
 * filled with the tonal primary container and edged with a subtle primary rim.
 * Hands are bold rounded pills: the hour hand uses on-primary-container, the
 * minute hand uses primary, and the second hand is a crisp orange line with a
 * pill tip. A clean pivot circle sits on top.
 *
 * The hands sweep smoothly (no ticking, no layout shift): angles are derived
 * from a requestAnimationFrame loop that recomputes fractions of a second, so
 * the minute/hour hands drift continuously with the seconds. All geometry is
 * drawn inside a fixed 200×200 viewBox, so re-renders never change the layout.
 */

const CENTER = 100
const LOBES = 12
const BASE_RADIUS = 86
const LOBE_DEPTH = 6
const SAMPLES = 240

/** Builds the closed 12-lobe scalloped flower silhouette path. */
function buildScallopPath() {
  const points = []

  for (let i = 0; i < SAMPLES; i++) {
    const theta = (i / SAMPLES) * Math.PI * 2
    const radius = BASE_RADIUS + LOBE_DEPTH * Math.cos(LOBES * theta)
    const x = CENTER + radius * Math.sin(theta)
    const y = CENTER - radius * Math.cos(theta)
    points.push(`${x.toFixed(2)} ${y.toFixed(2)}`)
  }

  return `M ${points.join(' L ')} Z`
}

const SCALLOP_PATH = buildScallopPath()

// Bearings of the hand lines, drawn pointing at 12 from the (100, 100) center.
const HOUR_HAND = { x1: 100, y1: 108, x2: 100, y2: 64 }
const MINUTE_HAND = { x1: 100, y1: 110, x2: 100, y2: 44 }
const SECOND_HAND = { x1: 100, y1: 118, x2: 100, y2: 36 }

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
    <div className="flex items-center justify-center select-none drop-shadow-xl">
      <svg
        viewBox="0 0 200 200"
        className="w-44 sm:w-48"
        aria-hidden="true"
        focusable="false"
      >
        {/* Scalloped Material You flower face */}
        <path
          d={SCALLOP_PATH}
          className="fill-[var(--md-primary-container)] stroke-[var(--md-primary)]"
          strokeWidth="1.5"
          strokeOpacity="0.35"
          strokeLinejoin="round"
        />

        {/* Hour hand — bold rounded pill in on-primary-container */}
        <line
          {...HOUR_HAND}
          transform={`rotate(${angles.hour} 100 100)`}
          className="stroke-[var(--md-on-primary-container)]"
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* Minute hand — bold rounded pill in primary */}
        <line
          {...MINUTE_HAND}
          transform={`rotate(${angles.minute} 100 100)`}
          className="stroke-[var(--md-primary)]"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Second hand — crisp orange line with a pill tip */}
        <g transform={`rotate(${angles.second} 100 100)`}>
          <line
            {...SECOND_HAND}
            className="stroke-[#f97316]"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="100" cy="36" r="3.5" className="fill-[#f97316]" />
        </g>

        {/* Center pivot */}
        <circle cx="100" cy="100" r="7" className="fill-[var(--md-primary)]" />
        <circle cx="100" cy="100" r="2.5" className="fill-[var(--md-surface-container-high)]" />
        <circle cx="100" cy="100" r="1.6" className="fill-[#f97316]" />
      </svg>
    </div>
  )
}
