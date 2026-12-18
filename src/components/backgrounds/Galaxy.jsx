import { useEffect, useMemo, useRef } from 'react'
import { Renderer, Program, Mesh, Color, Triangle } from 'ogl'
import './Galaxy.css'

/**
 * Galaxy — React Bits WebGL starfield (ogl).
 *
 * Four depth layers of procedural stars over deep `#030508` space. Each star
 * has a glowing core, a 4-point diffraction cross-flare and a slow twinkle.
 * The field rotates slowly and repels smoothly away from the mouse. A share of
 * the stars is tinted with the user's accent color (`color` prop) while the
 * rest keep a crisp white / blue / gold variety.
 *
 * The animation pauses while the tab is hidden and caps the pixel ratio at 1.5.
 */

const vertexShader = `
attribute vec2 uv;
attribute vec2 position;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0, 1);
}
`

const fragmentShader = `
precision highp float;

uniform float uTime;
uniform vec3 uResolution;
uniform vec2 uFocal;
uniform vec2 uRotation;
uniform float uStarSpeed;
uniform float uDensity;
uniform float uHueShift;
uniform float uSpeed;
uniform vec2 uMouse;
uniform float uGlowIntensity;
uniform float uSaturation;
uniform float uMouseRepulsion;
uniform float uTwinkleIntensity;
uniform float uRotationSpeed;
uniform float uRepulsionStrength;
uniform float uMouseActiveFactor;
uniform float uAutoCenterRepulsion;
uniform vec3 uColor;

varying vec2 vUv;

#define NUM_LAYER 4.0
#define STAR_COLOR_CUTOFF 0.2
#define MAT45 mat2(0.7071, -0.7071, 0.7071, 0.7071)
#define PERIOD 3.0

float Hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float tri(float x) {
  return abs(fract(x) * 2.0 - 1.0);
}

float tris(float x) {
  float t = fract(x);
  return 1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0));
}

float trisn(float x) {
  float t = fract(x);
  return 2.0 * (1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0))) - 1.0;
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

// One star: glowing core, 4-point diffraction cross-flare and soft falloff.
float Star(vec2 uv, float flare, float invReach) {
  float d = length(uv);
  float m = (0.05 * uGlowIntensity) / max(d, 0.0001);

  float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * flare * uGlowIntensity;

  uv *= MAT45;
  rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * 0.3 * flare * uGlowIntensity;

  m *= smoothstep(1.0, 0.2, d * invReach);
  return m;
}

// One depth layer of stars. Nearby cells are pushed away from the mouse.
vec3 StarLayer(vec2 uv, vec2 radial, vec2 repelAt, float pushCells, float spread) {
  vec3 col = vec3(0.0);
  vec2 gv = fract(uv) - 0.5;
  vec2 id = floor(uv);

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 si = id + offset;
      float seed = Hash21(si);
      float size = fract(seed * 345.32);
      float glossLocal = tri(uTime * uStarSpeed / (PERIOD * seed + 1.0));
      float flareSize = smoothstep(0.9, 1.0, size) * glossLocal;

      // Crisp white / blue / gold variety, then tinted with the accent color.
      float red = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 1.0)) + STAR_COLOR_CUTOFF;
      float blu = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 3.0)) + STAR_COLOR_CUTOFF;
      float grn = min(red, blu) * seed;
      vec3 base = vec3(red, grn, blu);

      float hue = atan(base.g - base.r, base.b - base.r) / (2.0 * 3.14159) + 0.5;
      hue = fract(hue + uHueShift / 360.0);
      float sat = length(base - vec3(dot(base, vec3(0.299, 0.587, 0.114)))) * (0.4 + uSaturation);
      float val = max(max(base.r, base.g), base.b);
      vec3 starColor = hsv2rgb(vec3(hue, sat, val));

      float tintAmount = 0.3 + 0.4 * Hash21(si + 5.0);
      base = mix(starColor, uColor * (0.65 + 0.6 * val), tintAmount);

      vec2 pad = vec2(
        tris(seed * 34.0 + uTime * uStarSpeed / 10.0),
        tris(seed * 38.0 + uTime * uStarSpeed / 30.0)
      ) - 0.5;

      // Mouse repulsion: stars near the pointer glide away.
      vec2 away = si + 0.5 + pad - repelAt;
      float dist = length(away);
      float q = dist * spread;
      float cells = pushCells * exp(-q * q);
      float moved = cells * inversesqrt(1.0 + cells * cells * 2.78);
      vec2 shift = away * (moved / max(dist, 0.0001));
      float invReach = 1.0 / max(1.0 - moved, 0.0001);

      float star = Star(gv - offset - pad - shift, flareSize, invReach);
      float twinkle = trisn(uTime * uSpeed + seed * 6.2831) * 0.5 + 1.0;
      twinkle = mix(1.0, twinkle, uTwinkleIntensity);

      col += star * twinkle * size * base;
    }
  }

  return col;
}

void main() {
  vec2 focalPx = uFocal * uResolution.xy;
  vec2 uv = (gl_FragCoord.xy - focalPx) / uResolution.y;
  vec2 mouseNorm = uMouse - vec2(0.5);

  vec2 repelAt = vec2(0.0);
  float strength = 0.0;
  float push = 0.0;

  if (uAutoCenterRepulsion > 0.0) {
    strength = uAutoCenterRepulsion;
    push = strength * 0.05;
  } else if (uMouseRepulsion > 0.5) {
    repelAt = (uMouse * uResolution.xy - focalPx) / uResolution.y;
    strength = max(uRepulsionStrength, 0.0);
    push = strength * 0.05 * uMouseActiveFactor;
  } else {
    uv += mouseNorm * 0.1 * uMouseActiveFactor;
  }

  float radius = 0.16 + 0.04 * strength;
  vec2 radial = length(uv) > 0.0001 ? normalize(uv) : vec2(1.0, 0.0);

  // Slow galaxy rotation.
  float angle = uTime * uRotationSpeed;
  mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  uv = rot * uv;
  radial = rot * radial;
  repelAt = rot * repelAt;

  mat2 orient = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x);
  uv = orient * uv;
  radial = orient * radial;
  repelAt = orient * repelAt;

  vec3 col = vec3(0.0);

  for (int k = 0; k < 4; k++) {
    float i = float(k) / NUM_LAYER;
    float depth = fract(i + uTime * uStarSpeed * 0.01);
    float scale = mix(20.0 * uDensity, 0.5 * uDensity, depth);
    float fade = depth * smoothstep(1.0, 0.9, depth);
    vec2 offset = vec2(i * 453.32);
    col += StarLayer(
      uv * scale + offset,
      radial,
      repelAt * scale + offset,
      push * scale,
      1.0 / (scale * radius)
    ) * fade;
  }

  // Deep #030508 space.
  vec3 background = vec3(0.0118, 0.0196, 0.0314);

  gl_FragColor = vec4(background + col, 1.0);
}
`

const DEFAULT_FOCAL = [0.5, 0.5]
const DEFAULT_ROTATION = [1.0, 0.0]

/** Parses a hex color with ogl Color, falling back to a calm blue. */
function parseColor(hex) {
  const safe = typeof hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#3b82f6'
  const color = new Color(safe)
  return [color.r, color.g, color.b]
}

export default function Galaxy({
  color = '#3b82f6',
  focal = DEFAULT_FOCAL,
  rotation = DEFAULT_ROTATION,
  starSpeed = 0.5,
  density = 1,
  hueShift = 140,
  speed = 1.0,
  mouseInteraction = true,
  glowIntensity = 0.3,
  saturation = 0.0,
  mouseRepulsion = true,
  repulsionStrength = 2,
  twinkleIntensity = 0.3,
  rotationSpeed = 0.1,
  autoCenterRepulsion = 0,
}) {
  const containerRef = useRef(null)
  const colorRef = useRef(color)

  useEffect(() => {
    colorRef.current = color
  }, [color])

  const settings = useMemo(
    () => ({
      focal,
      rotation,
      starSpeed,
      density: Math.max(0.01, density),
      hueShift,
      speed,
      mouseInteraction,
      glowIntensity: Math.max(0, glowIntensity),
      saturation: Math.max(0, saturation),
      mouseRepulsion,
      repulsionStrength: Math.max(0, repulsionStrength),
      twinkleIntensity: Math.min(1, Math.max(0, twinkleIntensity)),
      rotationSpeed,
      autoCenterRepulsion: Math.max(0, autoCenterRepulsion),
    }),
    [
      focal,
      rotation,
      starSpeed,
      density,
      hueShift,
      speed,
      mouseInteraction,
      glowIntensity,
      saturation,
      mouseRepulsion,
      repulsionStrength,
      twinkleIntensity,
      rotationSpeed,
      autoCenterRepulsion,
    ],
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    const renderer = new Renderer({
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      dpr: Math.min(window.devicePixelRatio || 1, 1.5),
    })
    const gl = renderer.gl
    if (!gl) return undefined

    gl.clearColor(0.0118, 0.0196, 0.0314, 1)

    const canvas = gl.canvas
    canvas.className = 'galaxy-canvas'
    container.appendChild(canvas)

    const geometry = new Triangle(gl)
    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [1, 1, 1] },
        uFocal: { value: [settings.focal[0] ?? 0.5, settings.focal[1] ?? 0.5] },
        uRotation: { value: [settings.rotation[0] ?? 1, settings.rotation[1] ?? 0] },
        uStarSpeed: { value: settings.starSpeed },
        uDensity: { value: settings.density },
        uHueShift: { value: settings.hueShift },
        uSpeed: { value: settings.speed },
        uMouse: { value: [0.5, 0.5] },
        uGlowIntensity: { value: settings.glowIntensity },
        uSaturation: { value: settings.saturation },
        uMouseRepulsion: { value: settings.mouseRepulsion ? 1 : 0 },
        uTwinkleIntensity: { value: settings.twinkleIntensity },
        uRotationSpeed: { value: settings.rotationSpeed },
        uRepulsionStrength: { value: settings.repulsionStrength },
        uMouseActiveFactor: { value: 0 },
        uAutoCenterRepulsion: { value: settings.autoCenterRepulsion },
        uColor: { value: parseColor(colorRef.current) },
      },
    })

    const mesh = new Mesh(gl, { geometry, program })

    let rafId = 0
    let lastTime = 0
    let elapsed = 0
    let lastColor = colorRef.current
    let parsedColor = parseColor(colorRef.current)

    const pointer = { x: 0.5, y: 0.5, target: 0, active: 0 }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      renderer.dpr = dpr
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    const draw = () => {
      if (lastColor !== colorRef.current) {
        lastColor = colorRef.current
        parsedColor = parseColor(lastColor)
      }

      program.uniforms.uTime.value = elapsed
      program.uniforms.uResolution.value = [canvas.width, canvas.height, 1]
      program.uniforms.uMouse.value = [pointer.x, pointer.y]
      program.uniforms.uMouseActiveFactor.value = pointer.active
      program.uniforms.uColor.value = parsedColor

      renderer.render({ scene: mesh })
    }

    const tick = (now) => {
      rafId = 0
      if (document.hidden) return

      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60
      lastTime = now
      elapsed += dt

      // Smooth hover repulsion.
      pointer.active += (pointer.target - pointer.active) * (1 - Math.exp(-dt / 0.325))

      draw()
      rafId = requestAnimationFrame(tick)
    }

    const start = () => {
      if (rafId || document.hidden) return
      lastTime = 0
      rafId = requestAnimationFrame(tick)
    }

    const stop = () => {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = 0
    }

    const onPointerMove = (event) => {
      pointer.x = event.clientX / Math.max(1, window.innerWidth)
      pointer.y = 1 - event.clientY / Math.max(1, window.innerHeight)
      pointer.target = settings.mouseInteraction ? 1 : 0
    }

    const onPointerLeave = () => {
      pointer.target = 0
    }

    const onVisibilityChange = () => {
      if (document.hidden) stop()
      else start()
    }

    resize()
    draw()

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('blur', onPointerLeave)
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    document.addEventListener('visibilitychange', onVisibilityChange)

    start()

    return () => {
      stop()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('blur', onPointerLeave)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      geometry.remove()
      program.remove()
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas)
      const lose = gl.getExtension('WEBGL_lose_context')
      if (lose) lose.loseContext()
    }
  }, [settings])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="galaxy-container pointer-events-none fixed inset-0 h-full w-full"
    />
  )
}
