import {
  Color,
  DirectionalLight,
  EdgesGeometry,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshLambertMaterial,
  OrthographicCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { Design, Part } from '../../engine';
import { colorsFor, finishOf, INK } from '../appearance';
import { explodeOffset } from '../viewer/arrange';
import { solidGeometry } from '../viewer/solids';
import type { Step } from './steps';

const [WIDTH, HEIGHT] = [960, 720];
const MARGIN = 1.06;

/** Gives the browser a moment, so the page can still scroll while pictures are drawn. */
const pause = () => new Promise((done) => setTimeout(done, 0));

/**
 * Draws one picture for each step, new parts in color and the rest pale, and hands them over one
 * by one until told to stop.
 */
export async function drawSteps(
  steps: readonly Step[],
  { color, model }: Pick<Design, 'color' | 'model'>,
  give: (id: string, url: string) => boolean,
): Promise<void> {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(WIDTH, HEIGHT, false);
  const colors = colorsFor(color, model);
  try {
    for (const step of steps) {
      const { adds, places, around, spread } = step;
      const fresh = [...places, ...adds];
      if (fresh.length + around.length === 0) continue;
      const scene = new Scene();
      const coop = new Group();
      coop.rotation.x = -Math.PI / 2;
      scene.add(coop, new HemisphereLight('#ffffff', '#cfcabb', 2.1));
      const sun = new DirectionalLight('#fff5e2', 1.9);
      sun.position.set(180, 320, step.from[1] > 0 ? -240 : 240);
      scene.add(sun);

      const add = (part: Part, pale: boolean) => {
        const finish = finishOf(part);
        const clear = finish === 'mesh' || finish === 'glass';
        const shape = solidGeometry(part.shape);
        const paint = new Color(colors[finish]);
        if (pale) paint.lerp(new Color('#ffffff'), 0.72);
        const solid = new Mesh(
          shape,
          new MeshLambertMaterial({
            color: paint,
            transparent: clear,
            opacity: finish === 'mesh' ? 0.35 : clear ? 0.75 : 1,
            // Keeps edges from flickering through the faces they outline.
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
          }),
        );
        const line = { color: INK, transparent: true, opacity: pale ? 0.22 : 0.8 };
        const edges = new LineSegments(new EdgesGeometry(shape, 20), new LineBasicMaterial(line));
        const piece = new Group();
        if (spread) piece.position.set(...explodeOffset(model, part.assembly, 1));
        piece.add(solid, edges);
        coop.add(piece);
      };
      around.forEach((part) => add(part, fresh.length > 0));
      fresh.forEach((part) => add(part, false));

      renderer.render(scene, cameraFor(scene, coop, step));
      const url = renderer.domElement.toDataURL('image/webp', 0.92);
      coop.traverse((item) => {
        if (!(item instanceof Mesh || item instanceof LineSegments)) return;
        item.geometry.dispose();
        item.material.dispose();
      });
      if (!give(step.id, url)) return;
      await pause();
    }
  } finally {
    renderer.dispose();
    // Browsers allow only a few of these at a time.
    renderer.forceContextLoss();
  }
}

/** Looks from the step's direction, exactly filling the picture. */
function cameraFor(scene: Scene, coop: Group, { from: [x, y, z] }: Step): OrthographicCamera {
  const camera = new OrthographicCamera();
  camera.position.set(x, z, -y).multiplyScalar(1000);
  camera.lookAt(0, 0, 0);
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  const [low, high] = [new Vector3().setScalar(Infinity), new Vector3().setScalar(-Infinity)];
  const at = new Vector3();
  coop.traverse((item) => {
    if (!(item instanceof Mesh)) return;
    const points = item.geometry.getAttribute('position');
    for (let i = 0; i < points.count; i++) {
      at.fromBufferAttribute(points, i)
        .applyMatrix4(item.matrixWorld)
        .applyMatrix4(camera.matrixWorldInverse);
      low.min(at);
      high.max(at);
    }
  });
  const half = (Math.max(high.y - low.y, ((high.x - low.x) * HEIGHT) / WIDTH) / 2) * MARGIN;
  const [middle, center] = [(low.x + high.x) / 2, (low.y + high.y) / 2];
  camera.left = middle - (half * WIDTH) / HEIGHT;
  camera.right = middle + (half * WIDTH) / HEIGHT;
  camera.top = center + half;
  camera.bottom = center - half;
  camera.near = -high.z - 10;
  camera.far = -low.z + 10;
  camera.updateProjectionMatrix();
  return camera;
}
