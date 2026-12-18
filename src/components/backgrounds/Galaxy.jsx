import { useMemo } from 'react'
import { hexToRgb, useShaderCanvas } from '../../utils/useShaderCanvas.js'

/**
 * Galaxy — live shader background.
 *
 * A slow rotating nebula with a soft core and a field of stars. The `color`
 * prop is the user's accent hex, so the nebula matches the rest of the UI.
 */

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform vec2 uRes;
uniform vec3 uColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453123);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  float t = uTime * 0.05;

  float radius = length(uv);
  float angle = atan(uv.y, uv.x);
  float swirl = sin(angle * 3.0 + radius * 9.0 - t * 3.0) * 0.5 + 0.5;

  float nebula = smoothstep(0.95, 0.0, radius) * (0.4 + swirl * 0.6);
  vec3 col = vec3(0.012, 0.016, 0.05);
  col += uColor * nebula * 0.9;
  col += mix(uColor, vec3(1.0), 0.45) * pow(nebula, 3.0) * 0.65;

  vec2 starCell = floor(gl_FragCoord.xy / 3.0);
  float star = step(0.988, hash(starCell + floor(t * 4.0)));
  col += vec3(star) * 0.85 * smoothstep(1.0, 0.15, radius);

  col += uColor * exp(-radius * 5.5) * 0.6;

  float vignette = 0.78 + 0.22 * smoothstep(1.2, 0.2, radius * 1.4);
  gl_FragColor = vec4(col * vignette, 1.0);
}
`

export default function Galaxy({ color = '#3b82f6' }) {
  const uniforms = useMemo(() => ({ uColor: hexToRgb(color) }), [color])
  const canvasRef = useShaderCanvas(FRAGMENT_SHADER, uniforms)

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    />
  )
}
