import { useEffect, useMemo, useState } from 'react'
import { hexToRgb, useShaderCanvas } from '../../utils/useShaderCanvas.js'
import './Galaxy.css'

/**
 * Galaxy — live shader background.
 *
 * A slow, soft Fractal Brownian Motion (FBM) nebula drifts over deep `#030508`
 * space. The nebula follows the user's accent hex (`color` prop). Three depth
 * layers of stars add soft bloom halos and a gentle twinkle. A small mouse
 * parallax shifts the stars and the cloud, so the sky feels deep but calm.
 */

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform vec2 uRes;
uniform vec3 uColor;
uniform vec2 uMouse;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(269.5, 183.3))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Fractal Brownian Motion: soft layers of noise that build a cloud.
float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;

  for (int i = 0; i < 5; i++) {
    value += amp * noise(p);
    p = p * 2.02 + vec2(11.3, 7.1);
    amp *= 0.5;
  }

  return value;
}

// One depth layer of stars. Each star has a soft bloom halo, a crisp core
// and a slow twinkle. The depth value scales the parallax shift.
vec3 starLayer(vec2 px, float cellSize, float density, float seed, float depth, float t) {
  vec2 shifted = px + uMouse * cellSize * (0.05 + 0.11 * depth);
  vec2 g = shifted / cellSize;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;

  float h = hash(id + seed);
  float present = step(1.0 - density, h);

  vec2 offset = (vec2(hash2(id + seed + 1.3), hash2(id + seed + 7.7)) - 0.5) * 0.56;
  vec2 d = (f - offset) * cellSize;

  float twinkle = 0.6 + 0.4 * sin(t * (0.5 + 1.1 * hash2(id + seed + 3.1)) + h * 40.0);
  float size = 0.55 + 0.45 * hash2(id + seed + 5.5);

  float dist2 = dot(d, d);
  float core = exp(-dist2 / (1.4 + 1.8 * depth));
  float halo = exp(-sqrt(dist2) / (2.6 + 3.2 * depth)) * 0.42;

  float intensity = (core * 1.35 + halo) * size * twinkle * present;
  vec3 tint = mix(vec3(1.0), mix(uColor, vec3(1.0), 0.35), 0.45 * hash2(id + seed + 9.9));

  return tint * intensity * mix(1.0, 0.7, depth);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float t = uTime;
  float minRes = min(uRes.x, uRes.y);
  vec2 uv = (px - 0.5 * uRes) / minRes;

  // Deep #030508 sky.
  vec3 col = vec3(0.0118, 0.0196, 0.0314);

  // Soft, slow-drifting FBM nebula tinted with the accent color.
  vec2 drift = vec2(t * 0.006, -t * 0.0045);
  vec2 cloudUv = uv * 1.55 + drift + uMouse * 0.025;
  float base = fbm(cloudUv);
  float detail = fbm(cloudUv + vec2(5.2, 1.3) + base * 1.15 - drift * 0.6);
  float cloud = smoothstep(0.34, 0.92, base * 0.68 + detail * 0.52);

  // Keep the cloud off the edges so the page stays quiet.
  float radial = 1.0 - smoothstep(0.08, 1.0, length(uv + uMouse * 0.02));
  vec3 deepNebula = mix(uColor * 0.62, vec3(0.26, 0.17, 0.66), 0.36);
  col += deepNebula * cloud * radial * 0.5;
  col += uColor * pow(cloud, 2.4) * radial * 0.16;

  // Very faint accent haze behind the center.
  col += uColor * exp(-length(uv) * 3.4) * 0.045;

  // Three star depth layers: near, mid, far.
  col += starLayer(px, 128.0, 0.34, 3.0, 0.25, t) * 0.85;
  col += starLayer(px, 74.0, 0.3, 17.0, 0.6, t) * 0.9;
  col += starLayer(px, 43.0, 0.26, 41.0, 1.0, t);

  // Gentle vignette.
  float vignette = 0.8 + 0.2 * (1.0 - smoothstep(0.25, 1.25, length(uv) * 1.35));
  gl_FragColor = vec4(col * vignette, 1.0);
}
`

export default function Galaxy({ color = '#3b82f6' }) {
  const [mouse] = useState(() => [0, 0])

  useEffect(() => {
    const onPointerMove = (event) => {
      const width = Math.max(1, window.innerWidth)
      const height = Math.max(1, window.innerHeight)
      mouse[0] = (event.clientX / width - 0.5) * 2
      mouse[1] = -(event.clientY / height - 0.5) * 2
    }

    const onPointerLeave = () => {
      mouse[0] = 0
      mouse[1] = 0
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('blur', onPointerLeave)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('blur', onPointerLeave)
    }
  }, [mouse])

  // uMouse is one live array. The pointer listener changes it in place, so the
  // page does not re-render on every mouse move.
  const uniforms = useMemo(
    () => ({ uColor: hexToRgb(color), uMouse: mouse }),
    [color, mouse],
  )
  const canvasRef = useShaderCanvas(FRAGMENT_SHADER, uniforms)

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="galaxy-canvas fixed inset-0 h-full w-full pointer-events-none"
    />
  )
}
