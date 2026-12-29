import { Html } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import { BufferGeometry, Vector3 } from 'three';
import { formatFeet, type Layout } from '../../engine';
import type { Vec3 } from '../../engine/geometry';
import { INK } from '../appearance';
import { linesAround, measure } from '../dimensions';

const TICK = 3;

/** Size lines around the coop, with labels that always face the viewer. */
export default function Sizes({ layout }: { layout: Layout }) {
  const lines = useMemo(() => linesAround(measure(layout)), [layout.parts]);
  const geometry = useMemo(() => {
    const at = (p: Vec3, d: Vec3, n: number) =>
      new Vector3(p[0] + d[0] * n, p[1] + d[1] * n, p[2] + d[2] * n);
    return new BufferGeometry().setFromPoints(
      lines.flatMap(({ from, to, tick }) => [
        new Vector3(...from),
        new Vector3(...to),
        ...[from, to].flatMap((end) => [at(end, tick, -TICK), at(end, tick, TICK)]),
      ]),
    );
  }, [lines]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <>
      <lineSegments geometry={geometry} raycast={() => null}>
        <lineBasicMaterial color={INK} />
      </lineSegments>
      {lines.map(({ from, to }) => {
        const middle = from.map((v, i) => (v + to[i]!) / 2) as unknown as Vec3;
        return (
          <Html key={[...from, ...to].join()} position={middle} center zIndexRange={[5, 0]}>
            <span className="size">
              {formatFeet(Math.hypot(...from.map((v, i) => to[i]! - v)))}
            </span>
          </Html>
        );
      })}
    </>
  );
}
