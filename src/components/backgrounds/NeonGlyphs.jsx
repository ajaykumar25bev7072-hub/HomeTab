import { useMemo } from 'react'
import { hexToRgb, useShaderCanvas } from '../../utils/useShaderCanvas.js'
import './NeonGlyphs.css'

/**
 * Neon Glyphs — live shader background.
 *
 * A quiet field of small, thin glyphs over deep `#050508` sky. The grid has
 * wide spacing and low base opacity (0.22 to 0.35). A soft radial vignette
 * keeps the center dark behind the Clock and Search bar. A diagonal light
 * sweep in the user's accent hex (`color` prop) passes slowly across the page.
 */

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform vec2 uRes;
uniform vec3 uColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

// Thin glyph shapes inside a cell. p is in [-0.5, 0.5].
float glyph(vec2 p, float kind) {
  vec2 a = abs(p);
  float aa = 0.022;

  if (kind < 0.25) {
    // Small square frame.
    float box = max(a.x, a.y);
    return (1.0 - smoothstep(0.24 - aa, 0.24, box)) * smoothstep(0.17, 0.17 + aa, box);
  }

  if (kind < 0.5) {
    // Plus.
    float v = (1.0 - smoothstep(0.04 - aa, 0.04, a.x)) * (1.0 - smoothstep(0.24 - aa, 0.24, a.y));
    float h = (1.0 - smoothstep(0.04 - aa, 0.04, a.y)) * (1.0 - smoothstep(0.24 - aa, 0.24, a.x));
    return max(v, h);
  }

  if (kind < 0.75) {
    // Diamond ring.
    float d = a.x + a.y;
    return (1.0 - smoothstep(0.34 - aa, 0.34, d)) * smoothstep(0.22, 0.22 + aa, d);
  }

  // X cross.
  float d1 = abs(p.x - p.y) * 0.7071;
  float d2 = abs(p.x + p.y) * 0.7071;
  float x = max(
    1.0 - smoothstep(0.04 - aa, 0.04, d1),
    1.0 - smoothstep(0.04 - aa, 0.04, d2)
  );
  return x * (1.0 - smoothstep(0.25 - aa, 0.25, max(a.x, a.y)));
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float t = uTime;
  float minRes = min(uRes.x, uRes.y);

  // Wide grid: 56px cells, slow upward drift with a faint sway.
  float cell = 56.0;
  vec2 grid = px / cell;
  grid.y += t * 0.28;
  grid.x += sin(t * 0.22 + floor(grid.y) * 0.45) * 0.1;

  vec2 id = floor(grid);
  vec2 f = fract(grid) - 0.5;

  float kind = hash(id);
  float shape = glyph(f, kind);

  // Base opacity stays between 0.22 and 0.35, with a slow, quiet breath.
  float base = mix(0.22, 0.35, hash(id + 4.2));
  float breath = 0.82 + 0.18 * sin(t * 0.55 + hash(id + 8.6) * 6.2831);
  float alpha = base * breath;

  // Diagonal light sweep in the accent color.
  float along = (px.x + px.y) / max(uRes.x + uRes.y, 1.0);
  float wavePos = fract(along * 1.15 - t * 0.055);
  float wave = exp(-pow((wavePos - 0.5) * 5.5, 2.0));

  // Deep #050508 sky.
  vec3 col = vec3(0.0196, 0.0196, 0.0314);

  // Glyph body: accent tint, lifted inside the sweep.
  vec3 glyphColor = mix(uColor, vec3(1.0), 0.28 + 0.22 * wave);
  col += glyphColor * shape * (alpha + wave * 0.42);
  col += uColor * shape * wave * 0.1;

  // Soft accent light from the sweep, very low.
  col += uColor * wave * 0.022;

  // Soft radial vignette: the center stays dark and readable.
  float dist = length((px - 0.5 * uRes) / minRes);
  float outer = 0.82 + 0.18 * (1.0 - smoothstep(0.3, 1.2, dist * 1.25));
  float centerMask = smoothstep(0.12, 0.64, dist);
  vec3 result = col * outer;
  // Fade the glyphs near the center (dark sky base from the start).
  vec3 sky = vec3(0.0196, 0.0196, 0.0314);
  result = mix(sky, result, 0.22 + 0.78 * centerMask);

  gl_FragColor = vec4(result, 1.0);
}
`

export default function NeonGlyphs({ color = '#3b82f6' }) {
  const uniforms = useMemo(() => ({ uColor: hexToRgb(color) }), [color])
  const canvasRef = useShaderCanvas(FRAGMENT_SHADER, uniforms)

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="neon-glyphs-canvas fixed inset-0 h-full w-full pointer-events-none"
    />
  )
}
