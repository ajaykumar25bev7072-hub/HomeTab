import { useMemo } from 'react'
import { hexToRgb, useShaderCanvas } from '../../utils/useShaderCanvas.js'

/**
 * Aurora — live shader background.
 *
 * Slow glowing bands that follow the user's accent color. The color prop
 * `colorStops` is an array of three hex colors: the first and third are the
 * accent, and the middle one adds a cool sky tone.
 */

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform vec2 uRes;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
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

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = vec2(uv.x * (uRes.x / uRes.y), uv.y) * 3.0;
  float t = uTime * 0.12;

  float flow = noise(vec2(p.x * 0.8 + t * 0.6, p.y * 1.4 + t * 0.4));
  float waveA = sin(p.x * 1.4 + t * 1.8 + flow * 2.4) * 0.5 + 0.5;
  float waveB = sin(p.x * 0.9 - t * 1.3 + flow * 1.6) * 0.5 + 0.5;

  float curtain = smoothstep(0.12, 0.88, waveA * 0.65 + flow * 0.35);
  vec3 col = mix(uColorA, uColorB, curtain);
  col = mix(col, uColorC, smoothstep(0.25, 0.9, waveB) * 0.55);

  float ribbon = exp(-pow((uv.y - (0.32 + waveA * 0.42)) * 2.4, 2.0));
  vec3 base = vec3(0.015, 0.025, 0.07);
  vec3 tone = base + col * (0.2 + ribbon * 1.15);

  float vignette = 0.72 + 0.28 * smoothstep(1.25, 0.25, length(uv - 0.5) * 1.5);
  gl_FragColor = vec4(tone * vignette, 1.0);
}
`

const FALLBACK_STOPS = ['#3b82f6', '#38bdf8', '#3b82f6']

export default function Aurora({ colorStops = FALLBACK_STOPS }) {
  const uniforms = useMemo(() => {
    const stops = Array.isArray(colorStops) && colorStops.length >= 3 ? colorStops : FALLBACK_STOPS

    return {
      uColorA: hexToRgb(stops[0]),
      uColorB: hexToRgb(stops[1]),
      uColorC: hexToRgb(stops[2]),
    }
  }, [colorStops])

  const canvasRef = useShaderCanvas(FRAGMENT_SHADER, uniforms)

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    />
  )
}
