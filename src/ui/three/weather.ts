/** Small things in the air: snow, seeds, sand, bubbles. All of the moving happens on the graphics card, in one go. */
import { BufferAttribute, BufferGeometry, Color, Points, ShaderMaterial, Vector2 } from 'three';
import type { AirDef } from '../../data/lands.ts';
import type { Look3D } from './colors.ts';

/** The box they move in, in units of the land. It reaches from the hills to a bit in front of the fight. */
const BOX = { wide: 2300, back: -1000, front: 160 };
/** Even a slow wind has to come round without a jump. */
const EDGE = 0.12;

export function buildAir(air: AirDef, look: Look3D, rich: number, time: { value: number }): Points {
  const count = Math.max(10, Math.round(air.count * (0.35 + 0.65 * rich)));
  const seeds = new Float32Array(count * 3);
  let s = 4211;
  for (let i = 0; i < seeds.length; i++) { s = (s * 16807) % 2147483647; seeds[i] = s / 2147483647; }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(seeds, 3));
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {
      time, color: { value: new Color(air.color) }, size: { value: air.size }, tall: { value: air.tall }, thin: { value: air.thin ?? 1 },
      go: { value: new Vector2(air.drift, -air.fall) }, wobble: { value: air.wobble }, strength: { value: air.strength },
      pixels: { value: 1 }, look: { value: { blocks: 0, poly: 1, real: 2 }[look] },
    },
    vertexShader: `uniform float time, size, tall, wobble, pixels; uniform vec2 go; varying float shown;
      void main(){
        float own = 0.7 + 0.6 * fract(position.x * 91.7);
        float u = fract(position.x + go.x * own * time / ${BOX.wide.toFixed(1)});
        float v = fract(position.y + go.y * own * time / tall);
        vec3 p = vec3((u - 0.5) * ${BOX.wide.toFixed(1)}, v * tall, mix(${BOX.back.toFixed(1)}, ${BOX.front.toFixed(1)}, position.z));
        float turn = time * (0.6 + own * 0.7) + position.z * 40.0;
        p += vec3(sin(turn), cos(turn * 0.8) * 0.5, 0.0) * wobble;
        shown = smoothstep(0.0, ${EDGE}, v) * smoothstep(1.0, ${(1 - EDGE).toFixed(2)}, v);
        vec4 seen = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * seen;
        gl_PointSize = max(1.5, size * own * length(modelMatrix[0].xyz) * pixels * projectionMatrix[1][1] / -seen.z);
      }`,
    fragmentShader: `uniform vec3 color; uniform float strength, thin, look; varying float shown;
      void main(){
        vec2 d = (gl_PointCoord - 0.5) * 2.0; d.x /= thin;
        float a = look < 0.5 ? step(max(abs(d.x), abs(d.y)), 0.9) : look < 1.5 ? step(abs(d.x) + abs(d.y), 1.0) : smoothstep(1.0, 0.25, length(d));
        if (a <= 0.0) discard;
        gl_FragColor = vec4(color, a * shown * strength);
        #include <colorspace_fragment>
      }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return points;
}
