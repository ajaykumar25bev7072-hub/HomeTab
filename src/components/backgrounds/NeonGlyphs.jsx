import { useEffect, useRef } from 'react'
import './NeonGlyphs.css'

/**
 * Neon Glyphs — React Bits Letter Glitch canvas.
 *
 * A full-viewport grid of crisp monospace characters that randomly mutate and
 * smoothly interpolate their color between dark emerald / slate tones and the
 * user's accent color (`color` prop). A radial center vignette keeps the center
 * Clock and Search bar readable over the animated glyphs.
 *
 * The animation pauses while the tab is hidden and cleans up on unmount.
 */

const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$&*()-_+=/[]{};:<>.,'
const FONT_SIZE = 16
const CHAR_WIDTH = 10
const CHAR_HEIGHT = 20
const GLITCH_SPEED = 50
const BACKGROUND = '#05070d'

/** Parses '#rrggbb' into an [r, g, b] array, with a calm blue fallback. */
function parseHex(hex) {
  const safe = typeof hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#3b82f6'
  return [
    parseInt(safe.slice(1, 3), 16),
    parseInt(safe.slice(3, 5), 16),
    parseInt(safe.slice(5, 7), 16),
  ]
}

function mixRgb(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ]
}

/** Palette: dark emerald, dark slate, dim accent, accent and a light accent. */
function buildPalette(hex) {
  const accent = parseHex(hex)
  return [
    [27, 61, 51],
    [43, 69, 57],
    [51, 65, 85],
    mixRgb(accent, [5, 7, 13], 0.45),
    accent,
    mixRgb(accent, [255, 255, 255], 0.35),
  ]
}

function randomChar() {
  return CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)]
}

function randomColor(palette) {
  return palette[Math.floor(Math.random() * palette.length)]
}

export default function NeonGlyphs({ color = '#3b82f6' }) {
  const canvasRef = useRef(null)
  const paletteRef = useRef(buildPalette(color))

  useEffect(() => {
    paletteRef.current = buildPalette(color)
  }, [color])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return undefined

    let letters = []
    let columns = 0
    let rows = 0
    let rafId = 0
    let intervalId = 0
    let lastTime = 0
    let width = window.innerWidth
    let height = window.innerHeight

    const initLetters = () => {
      const total = columns * rows
      letters = new Array(total)
      for (let i = 0; i < total; i++) {
        const start = mixRgb([27, 61, 51], [5, 7, 13], 0.6)
        letters[i] = {
          char: randomChar(),
          color: [...start],
          target: randomColor(paletteRef.current),
        }
      }
    }

    const resize = () => {
      width = Math.max(1, window.innerWidth)
      height = Math.max(1, window.innerHeight)
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      columns = Math.ceil(width / CHAR_WIDTH)
      rows = Math.ceil(height / CHAR_HEIGHT)

      initLetters()
      draw()
    }

    const draw = () => {
      ctx.fillStyle = BACKGROUND
      ctx.fillRect(0, 0, width, height)

      ctx.font = `${FONT_SIZE}px ui-monospace, SFMono-Regular, Menlo, Consolas, "Courier New", monospace`
      ctx.textBaseline = 'top'

      for (let i = 0; i < letters.length; i++) {
        const letter = letters[i]
        const col = i % columns
        const row = Math.floor(i / columns)
        const x = col * CHAR_WIDTH + CHAR_WIDTH / 2
        const y = row * CHAR_HEIGHT

        ctx.fillStyle = `rgb(${letter.color[0]}, ${letter.color[1]}, ${letter.color[2]})`
        ctx.fillText(letter.char, x, y)
      }

      // Radial center vignette: keeps the center Clock and Search bar crisp.
      const cx = width / 2
      const cy = height / 2
      const radius = Math.hypot(width / 2, height / 2)
      const vignette = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
      vignette.addColorStop(0, 'rgba(5, 7, 13, 0.72)')
      vignette.addColorStop(1, 'rgba(5, 7, 13, 0.15)')
      ctx.fillStyle = vignette
      ctx.fillRect(0, 0, width, height)
    }

    const glitch = () => {
      if (!letters.length) return
      const palette = paletteRef.current
      const count = Math.max(1, Math.floor(letters.length * 0.02))
      for (let n = 0; n < count; n++) {
        const index = Math.floor(Math.random() * letters.length)
        const letter = letters[index]
        if (!letter) continue
        letter.char = randomChar()
        letter.target = randomColor(palette)
      }
    }

    const frame = (now) => {
      rafId = 0
      if (document.hidden) return

      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0.016
      lastTime = now
      // Smooth color interpolation: ease toward the target color.
      const factor = 1 - Math.exp(-dt * 9)

      for (let i = 0; i < letters.length; i++) {
        const letter = letters[i]
        const c = letter.color
        const t = letter.target
        c[0] += (t[0] - c[0]) * factor
        c[1] += (t[1] - c[1]) * factor
        c[2] += (t[2] - c[2]) * factor
      }

      draw()
      rafId = requestAnimationFrame(frame)
    }

    const start = () => {
      if (rafId || document.hidden) return
      lastTime = 0
      rafId = requestAnimationFrame(frame)
    }

    const stop = () => {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = 0
    }

    const startGlitch = () => {
      if (intervalId) return
      intervalId = window.setInterval(glitch, GLITCH_SPEED)
    }

    const stopGlitch = () => {
      if (intervalId) window.clearInterval(intervalId)
      intervalId = 0
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop()
        stopGlitch()
      } else {
        start()
        startGlitch()
      }
    }

    resize()
    start()
    startGlitch()

    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      stop()
      stopGlitch()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="neon-glyphs-canvas" />
}
