/** Collects painted pieces into one geometry, so a whole soldier is a handful of draws and not fifty. */
import {
  BufferAttribute, BufferGeometry, Color, Matrix4, Quaternion, Vector3,
} from 'three';
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const UP = new Vector3(0, 1, 0);

export type Finish = 'flat' | 'smooth' | 'own';

export class Mesher {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly colors: number[] = [];

  get empty(): boolean {
    return this.positions.length === 0;
  }

  /** `finish`: every face its own light, round all over (with sharp edges kept), or as the piece came. */
  add(piece: BufferGeometry, color: Color, place?: Matrix4, finish: Finish = 'flat'): this {
    let geo = piece;
    if (finish === 'smooth') {
      const bare = new BufferGeometry();
      bare.setAttribute('position', geo.getAttribute('position'));
      bare.setIndex(geo.getIndex());
      geo = toCreasedNormals(mergeVertices(bare, 1e-3), 0.95);
    }
    if (geo.getIndex()) geo = geo.toNonIndexed();
    else if (geo === piece) geo = geo.clone();
    if (finish === 'flat') geo.computeVertexNormals();
    if (place) geo.applyMatrix4(place);
    const at = geo.getAttribute('position');
    const normal = geo.getAttribute('normal');
    const mirrored = place !== undefined && place.determinant() < 0;
    for (let i = 0; i < at.count; i++) {
      const k = mirrored && i % 3 ? (i % 3 === 1 ? i + 1 : i - 1) : i;
      this.positions.push(at.getX(k), at.getY(k), at.getZ(k));
      this.normals.push(normal.getX(k), normal.getY(k), normal.getZ(k));
      this.colors.push(color.r, color.g, color.b);
    }
    return this;
  }

  /** One flat face with four corners, counterclockwise seen from outside. */
  quad(a: number[], b: number[], c: number[], d: number[], normal: number[], color: Color): void {
    for (const p of [a, b, c, a, c, d]) {
      this.positions.push(p[0], p[1], p[2]);
      this.normals.push(normal[0], normal[1], normal[2]);
      this.colors.push(color.r, color.g, color.b);
    }
  }

  /** Soft shade that is always there: darker near the ground and below, as if the light came from the sky. */
  shade(tall: number, amount: number): this {
    for (let i = 0; i < this.positions.length; i += 3) {
      const low = 1 - Math.min(1, Math.max(0, this.positions[i + 1] / tall));
      const under = Math.max(0, -this.normals[i + 1]);
      const keep = (1 - amount * low * low) * (1 - amount * 0.8 * under);
      this.colors[i] *= keep;
      this.colors[i + 1] *= keep;
      this.colors[i + 2] *= keep * (1 + (1 - keep) * 0.25);
    }
    return this;
  }

  done(): BufferGeometry {
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(this.positions), 3));
    geo.setAttribute('normal', new BufferAttribute(new Float32Array(this.normals), 3));
    geo.setAttribute('color', new BufferAttribute(new Float32Array(this.colors), 3));
    return geo;
  }
}

export const at = (x: number, y: number, z: number, sx = 1, sy = sx, sz = sx): Matrix4 =>
  new Matrix4().makeScale(sx, sy, sz).setPosition(x, y, z);

/** Lays something that stands along y, one unit tall and centered, from one point to another. */
export function along(from: Vector3, to: Vector3, wide = 1, deep = wide): Matrix4 {
  const way = to.clone().sub(from);
  const long = way.length() || 0.001;
  return new Matrix4().compose(from.clone().add(to).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(UP, way.divideScalar(long)), new Vector3(wide, long, deep));
}
