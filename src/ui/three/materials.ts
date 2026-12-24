/** One material per look for everything that is painted per point, with a little texture worked out on the graphics card. */
import { DoubleSide, FrontSide, MeshLambertMaterial, MeshStandardMaterial, type Material } from 'three';
import type { Look3D } from './colors.ts';

const NOISE = `
float grainHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float grain(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(grainHash(i), grainHash(i + vec3(1,0,0)), f.x), mix(grainHash(i + vec3(0,1,0)), grainHash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(grainHash(i + vec3(0,0,1)), grainHash(i + vec3(1,0,1)), f.x), mix(grainHash(i + vec3(0,1,1)), grainHash(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;

/** Pixels on cubes, or dirt and scratches. `size` is how big the grain is in the model's own units. */
function textured(material: MeshLambertMaterial | MeshStandardMaterial, look: Look3D, size: number, sway: { value: number } | null): void {
  material.onBeforeCompile = (shader) => {
    if (sway) shader.uniforms.time = sway;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vGrain;${sway ? '\nuniform float time;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvGrain = position;${sway ? `
        #ifdef USE_INSTANCING
          vec3 root = instanceMatrix[3].xyz;
          transformed.x += sin(time * 1.7 + root.x * 0.02 + root.z * 0.03) * position.y * position.y * ${look === 'blocks' ? '0.008' : '0.03'};
        #endif` : ''}`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vGrain;\n${NOISE}`);
    if (look === 'blocks') {
      shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= 0.86 + 0.24 * grainHash(floor(vGrain / ${size.toFixed(2)} + 0.01) + 3.0);`);
    } else if (look === 'real') {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
          float rough1 = grain(vGrain / ${size.toFixed(2)}), rough2 = grain(vGrain / ${(size * 0.27).toFixed(2)});
          diffuseColor.rgb *= 0.66 + 0.42 * rough1 + 0.2 * rough2;`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { float h = rough1 * 1.4 + rough2; vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
            vec3 g = cross(py, normal) * dFdx(h) + cross(normal, px) * dFdy(h);
            float d = dot(px, cross(py, normal)); normal = normalize(abs(d) * normal - sign(d) * g * ${(size * 0.05).toFixed(3)}); }`);
    }
  };
  material.customProgramCacheKey = () => `${look}/${size}/${sway !== null}`;
}

export interface PaintOptions {
  grain?: number;
  sway?: { value: number };
  both?: boolean;
  smooth?: boolean;
}

export function painted(look: Look3D, { grain = look === 'blocks' ? 2.2 : 9, sway, both = false, smooth = false }: PaintOptions = {}): Material {
  const side = both ? DoubleSide : FrontSide;
  const material = look === 'real'
    ? new MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0.06, side })
    : new MeshLambertMaterial({ vertexColors: true, side, flatShading: look === 'poly' && !smooth });
  if (look !== 'poly' || sway) textured(material, look, grain, sway ?? null);
  return material;
}

export function glass(look: Look3D): Material {
  return look === 'real'
    ? new MeshStandardMaterial({ color: '#dff0ff', transparent: true, opacity: 0.2, roughness: 0.08, metalness: 0.1, depthWrite: false })
    : new MeshLambertMaterial({ color: '#dcefff', transparent: true, opacity: 0.26, depthWrite: false });
}
