/** Takes a photo of one model, for buttons, cards and every small canvas. */
import {
  CircleGeometry, Color, DirectionalLight, Fog, HemisphereLight, Mesh, MeshBasicMaterial, NeutralToneMapping, NoToneMapping, OrthographicCamera,
  PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer, type Material, type ShaderMaterial,
} from 'three';
import type { LandDef } from '../../data/lands.ts';
import type { Doodle } from '../art/pen.ts';
import type { Look3D } from './colors.ts';
import { buildLand } from './land.ts';
import { glass, painted } from './materials.ts';
import { modelOf } from './models.ts';

const LARGEST = 1024;

interface Studio {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: OrthographicCamera;
  paints: Partial<Record<Look3D, [Material, Material]>>;
}
let studio: Studio | null = null;

function open(): Studio {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(1);
  renderer.setSize(LARGEST, LARGEST, false);
  const scene = new Scene();
  const sun = new DirectionalLight('#fff4e0', 2.6);
  sun.position.set(-0.6, 0.9, 1);
  scene.add(sun, new HemisphereLight('#ffffff', '#9a8f8a', 1.5));
  return { renderer, scene, camera: new OrthographicCamera(), paints: {} };
}

/** A picture of `box` (in drawing units, y down) with `scale` pixels per unit. */
export function photo(art: Doodle, look: Look3D, box: [number, number, number, number], scale: number): HTMLCanvasElement {
  studio ??= open();
  const { renderer, scene, camera } = studio;
  const [left, top, right, bottom] = box;
  const small = Math.min(1, LARGEST / ((right - left) * scale), LARGEST / ((bottom - top) * scale));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil((right - left) * scale));
  canvas.height = Math.max(1, Math.ceil((bottom - top) * scale));
  const [wide, tall] = [Math.max(1, Math.floor(canvas.width * small)), Math.max(1, Math.floor(canvas.height * small))];
  const model = modelOf(art, look, false);
  const [body, clear] = (studio.paints[look] ??= [painted(look, { rim: 0.35, ...(look === 'real' ? { grain: 5, bump: 0.35 } : {}) }), glass(look)]);
  const meshes = model.parts.map(({ geo, glass: see }) => new Mesh(geo, see ? clear : body));
  for (const mesh of meshes) {
    mesh.rotation.y = model.person ? -0.62 : -0.3;
    scene.add(mesh);
  }
  Object.assign(camera, { left, right, top: -top, bottom: -bottom, near: -2000, far: 2000 });
  camera.updateProjectionMatrix();
  renderer.toneMapping = look === 'real' ? NeutralToneMapping : NoToneMapping;
  renderer.setViewport(0, LARGEST - tall, wide, tall);
  renderer.setScissor(0, LARGEST - tall, wide, tall);
  renderer.setScissorTest(true);
  renderer.clear();
  renderer.render(scene, camera);
  canvas.getContext('2d')!.drawImage(renderer.domElement, 0, 0, wide, tall, 0, 0, canvas.width, canvas.height);
  for (const mesh of meshes) scene.remove(mesh);
  return canvas;
}

/** A photo of a whole landscape, for scenes that are not the fight. `sun` hangs a big one over the hills, at that part of the width. */
export function landPhoto(def: LandDef, look: Look3D, width: number, height: number, { horizon = 0.57, night = false, sun = 0 }: { horizon?: number; night?: boolean; sun?: number } = {}): HTMLCanvasElement {
  studio ??= open();
  const { renderer } = studio;
  const scene = new Scene();
  const land = buildLand(def, look, night, 0.7, 5);
  const low = (night ? def.night : def.day)[1];
  scene.fog = new Fog(new Color(low), 1240, 6000);
  const light = new DirectionalLight(sun ? '#ffc890' : '#fff0d8', look === 'real' ? 3.2 : 2.4);
  light.position.set(sun ? 0.5 : -0.6, sun ? 0.55 : 1.1, sun ? -0.5 : 0.7);
  const air = new HemisphereLight(new Color(def.day[0]).lerp(new Color('#ffffff'), 0.6), new Color(def.ground), 1.3);
  scene.add(land.group, light, air);
  if (sun) {
    (land.dome.material as ShaderMaterial).uniforms.disc.value = -1;
    const size = 640;
    const disc = new Mesh(look === 'blocks' ? new PlaneGeometry(size * 1.7, size * 1.7) : new CircleGeometry(size, look === 'real' ? 64 : 12), new MeshBasicMaterial({ color: look === 'real' ? '#fff0c0' : '#ffd75e', fog: false, toneMapped: false }));
    // Far away things stay where the picture wants them: the middle of the view is the middle of the picture.
    disc.position.set((sun - 0.5) * (width / height) * 400 * (8080 / 880), 900, -7200);
    scene.add(disc);
  }
  const camera = new PerspectiveCamera();
  const [near, far] = [160, 16000];
  const k = near / 880;
  camera.position.set(0, 124, 880);
  camera.updateMatrixWorld();
  camera.projectionMatrix.makePerspective((-200 * width) / height * k, (200 * width) / height * k, 400 * horizon * k, -400 * (1 - horizon) * k, near, far);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  const [wide, tall] = [Math.max(1, Math.round(width)), Math.max(1, Math.round(height))];
  renderer.setSize(wide, tall, false);
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, wide, tall);
  renderer.toneMapping = look === 'real' ? NeutralToneMapping : NoToneMapping;
  renderer.clear();
  renderer.render(scene, camera);
  const canvas = document.createElement('canvas');
  canvas.width = wide;
  canvas.height = tall;
  canvas.getContext('2d')!.drawImage(renderer.domElement, 0, 0);
  renderer.setSize(LARGEST, LARGEST, false);
  land.dispose();
  return canvas;
}
