import { BufferAttribute, ExtrudeGeometry, Matrix4, Path, Shape, Vector2 } from 'three';
import type { BufferGeometry } from 'three';
import type { Axis, Point, Prism } from '../../engine/types';

/**
 * Columns are where the profile's two coordinates and the push direction land in the engine's
 * x, y, z axes. The 'y' case mirrors, so its triangles are flipped afterwards.
 */
const PLACE: Record<Axis, Matrix4> = {
  x: new Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1),
  y: new Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1),
  z: new Matrix4(),
};

const vectors = (points: readonly Point[]) => points.map(([a, b]) => new Vector2(a, b));

/** Builds a part's mesh in engine coordinates: inches, Z up. */
export function solidGeometry(prism: Prism): BufferGeometry {
  const shape = new Shape(vectors(prism.profile));
  shape.holes.push(...(prism.holes ?? []).map((hole) => new Path(vectors(hole))));
  const geometry = new ExtrudeGeometry(shape, {
    depth: prism.to - prism.from,
    bevelEnabled: false,
    steps: 1,
  });
  geometry.translate(0, 0, prism.from);
  geometry.applyMatrix4(PLACE[prism.axis]);
  if (prism.axis === 'y') flipTriangles(geometry);
  geometry.computeVertexNormals();
  surfaceCoordinates(geometry, prism.axis);
  return geometry;
}

function flipTriangles(geometry: BufferGeometry) {
  const position = geometry.getAttribute('position') as BufferAttribute;
  for (let i = 0; i < position.count; i += 3) {
    const [x, y, z] = [position.getX(i + 1), position.getY(i + 1), position.getZ(i + 1)];
    position.setXYZ(i + 1, position.getX(i + 2), position.getY(i + 2), position.getZ(i + 2));
    position.setXYZ(i + 2, x, y, z);
  }
}

/** Texture coordinates in inches, so siding grooves and roof ribs line up across parts. */
function surfaceCoordinates(geometry: BufferGeometry, axis: Axis) {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const uv = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    const sideways = Math.abs(normal.getX(i)) > 0.7;
    const upward = Math.abs(normal.getZ(i)) > 0.7;
    // A roof whose ridge runs front to back has its ribs going the other way.
    const turned = upward && axis === 'y';
    uv[2 * i] = sideways || turned ? position.getY(i) : position.getX(i);
    uv[2 * i + 1] = turned ? position.getX(i) : upward ? position.getY(i) : position.getZ(i);
  }
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
}
