/**
 * The vinyl surface of the 3D record. Fine concentric micro-grooves catch
 * the light as the record turns, and the same five grooves as in the flat
 * version glow and wobble with their frequency band.
 */

export const grooveVertex = /* glsl */ `
varying vec2 vPos;
varying vec3 vNormal;
varying vec3 vView;

void main() {
  vPos = position.xy;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const grooveFragment = /* glsl */ `
uniform float uTime;
uniform float uBands[5];
uniform vec3 uLight;

varying vec2 vPos;
varying vec3 vNormal;
varying vec3 vView;

const vec3 VINYL = vec3(0.025, 0.025, 0.028);
const vec3 INK = vec3(0.95, 0.93, 0.88);

void main() {
  float r = length(vPos);
  float th = atan(vPos.y, vPos.x);

  /* Micro-grooves: a sheen that sweeps round with the light, like real vinyl */
  float micro = 0.5 + 0.5 * sin(r * 900.0);
  float sweep = pow(abs(cos(th - uLight.x)), 24.0) + pow(abs(cos(th - uLight.x - 3.14159)), 24.0);
  float fresnel = pow(1.0 - max(dot(vNormal, vView), 0.0), 3.0);
  vec3 col = VINYL + vec3(0.11) * sweep * micro + vec3(0.06) * fresnel;

  /* The five grooves from the staff, spread across the playing surface */
  float px = fwidth(r);
  for (int k = 0; k < 5; k++) {
    float i = float(k);
    float band = uBands[k];
    float base = 0.42 + i * 0.12;
    float gr = base + (0.004 + band * 0.03) * sin(th * 6.0 + uTime * 2.0 + i);
    float d = abs(r - gr);
    float core = smoothstep(1.5 * px, 0.0, d);
    float glow = exp(-d * d / (0.00006 + band * 0.0004)) * (0.05 + band * 0.5);
    col += INK * (core * 0.7 + glow);
  }

  gl_FragColor = vec4(col, 1.0);
}
`;
