import { useEffect, useRef } from 'react'

/**
 * Shared WebGL canvas helper for the live background shaders.
 *
 * - Pauses the animation while the tab is hidden (`visibilitychange`).
 * - Caps the device pixel ratio at 1.5, so high-DPI screens do not drain the battery.
 * - Cleans up the GL program, buffer, and listeners on unmount.
 */

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

/** Turns a '#rrggbb' string into a 0..1 RGB array for a GLSL vec3 uniform. */
export function hexToRgb(hex) {
  const safe = typeof hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#3b82f6'

  return [
    parseInt(safe.slice(1, 3), 16) / 255,
    parseInt(safe.slice(3, 5), 16) / 255,
    parseInt(safe.slice(5, 7), 16) / 255,
  ]
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  if (!shader) return null

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }

  return shader
}

/**
 * @param {string} fragmentSource - GLSL fragment shader, always given `uTime` and `uRes`.
 * @param {Record<string, number | number[]>} uniforms - extra uniforms, updated live.
 * @returns {import('react').RefObject<HTMLCanvasElement | null>}
 */
export function useShaderCanvas(fragmentSource, uniforms) {
  const canvasRef = useRef(null)
  const uniformsRef = useRef(uniforms)

  useEffect(() => {
    uniformsRef.current = uniforms
  }, [uniforms])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    })
    if (!gl) return undefined

    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource)

    if (!vertexShader || !fragmentShader) {
      if (vertexShader) gl.deleteShader(vertexShader)
      if (fragmentShader) gl.deleteShader(fragmentShader)
      return undefined
    }

    const program = gl.createProgram()
    if (!program) return undefined

    gl.attachShader(program, vertexShader)
    gl.attachShader(program, fragmentShader)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      gl.deleteShader(vertexShader)
      gl.deleteShader(fragmentShader)
      return undefined
    }

    gl.useProgram(program)

    // One oversized triangle covers the whole viewport.
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

    const positionLocation = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(positionLocation)
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0)

    const timeLocation = gl.getUniformLocation(program, 'uTime')
    const resolutionLocation = gl.getUniformLocation(program, 'uRes')
    const uniformLocations = new Map()

    const getLocation = (name) => {
      if (!uniformLocations.has(name)) {
        uniformLocations.set(name, gl.getUniformLocation(program, name))
      }
      return uniformLocations.get(name)
    }

    // Cap the pixel ratio so high-DPI screens do not drain the battery.
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const width = Math.max(1, Math.floor(window.innerWidth * dpr))
      const height = Math.max(1, Math.floor(window.innerHeight * dpr))

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }

      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    const drawFrame = (elapsed) => {
      const values = uniformsRef.current || {}

      Object.entries(values).forEach(([name, value]) => {
        const location = getLocation(name)
        if (!location) return

        if (typeof value === 'number') {
          gl.uniform1f(location, value)
        } else if (Array.isArray(value) && value.length === 3) {
          gl.uniform3f(location, value[0], value[1], value[2])
        } else if (Array.isArray(value) && value.length === 2) {
          gl.uniform2f(location, value[0], value[1])
        }
      })

      gl.uniform1f(timeLocation, elapsed)
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    let frameId = 0
    let elapsed = 0
    let previousTime = 0

    const tick = (now) => {
      elapsed += previousTime ? (now - previousTime) / 1000 : 0
      previousTime = now
      drawFrame(elapsed)
      frameId = requestAnimationFrame(tick)
    }

    const start = () => {
      if (frameId || document.hidden) return
      previousTime = 0
      frameId = requestAnimationFrame(tick)
    }

    const stop = () => {
      if (frameId) cancelAnimationFrame(frameId)
      frameId = 0
      previousTime = 0
    }

    const onVisibilityChange = () => {
      if (document.hidden) stop()
      else start()
    }

    const onResize = () => {
      resize()
      if (document.hidden) drawFrame(elapsed)
    }

    resize()
    drawFrame(elapsed)
    start()

    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      stop()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vertexShader)
      gl.deleteShader(fragmentShader)
    }
  }, [fragmentSource])

  return canvasRef
}

export default useShaderCanvas
