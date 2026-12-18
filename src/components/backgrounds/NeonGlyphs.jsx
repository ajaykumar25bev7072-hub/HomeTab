import { useMemo } from 'react'
import { hexToRgb, useShaderCanvas } from '../../utils/useShaderCanvas.js'

/**
 * Neon Glyphs — live shader background.
 *
 * A drifting field of glowing glyph-like shapes. The `color` prop is the
 * user's accent hex, so the glyph glow follows the chosen color.
 */

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform vec2 uRes;
uniform vec3 uColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(269.5, 183.3))) * 43758.5453123);
}

// One glyph cell: a frame, a cross, or a bracket, picked by a hash.
float glyph(vec2 cell, float kind) {
  vec2 p = cell - 0.5;
  float box = max(abs(p.x), abs(p.y));
  float frame = step(0.3, box) * step(box, 0.43);
  float stem = step(abs(p.x), 0.065) * step(abs(p.y), 0.4);
  float bar = step(abs(p.y), 0.065) * step(abs(p.x), 0.35);
  float cross = max(stem, bar);

  if (kind < 0.34) return frame;
  if (kind < 0.67) return cross;
  return max(stem, step(0.12, p.x) * step(p.x, 0.24) * step(abs(p.y - 0.14), 0.3));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 pixel = gl_FragCoord.xy / min(uRes.x, uRes.y);
  float scale = 14.0;

  // Slowly drift the glyph columns downward.
  vec2 gridUv = pixel * scale;
  gridUv.y -= uTime * 1.6;
  gridUv.x += sin(uTime * 0.4 + floor(gridUv.y) * 0.35) * 0.15;

  vec2 cellIndex = floor(gridUv);
  vec2 cell = fract(gridUv);

  float kind = hash(cellIndex + 7.0);
  float shape = glyph(cell, kind);

  // Fade cells in and out so the field breathes.
  float pulse = 0.55 + 0.45 * sin(uTime * 1.4 + hash(cellIndex) * 6.2831 + cellIndex.x * 0.6);
  float glow = 0.35 + 0.65 * pulse;

  vec3 col = vec3(0.015, 0.018, 0.045);
  col += uColor * shape * glow;
  col += mix(uColor, vec3(1.0), 0.35) * shape * glow * 0.35;

  // Soft accent haze behind the glyphs.
  float haze = smoothstep(1.1, 0.1, length(uv - 0.5) * 1.3);
  col += uColor * haze * 0.12;

  float vignette = 0.75 + 0.25 * smoothstep(1.2, 0.2, length(uv - 0.5) * 1.5);
  gl_FragColor = vec4(col * vignette, 1.0);
}
`

export default function NeonGlyphs({ color = '#3b82f6' }) {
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
