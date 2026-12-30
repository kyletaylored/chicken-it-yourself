import { CameraControls } from '@react-three/drei';
import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useImperativeHandle, useMemo, useRef, type Ref } from 'react';
import {
  CanvasTexture,
  EdgesGeometry,
  Object3D,
  RepeatWrapping,
  SRGBColorSpace,
  type BufferGeometry,
  type PerspectiveCamera,
} from 'three';
import type { Design, Layout, ModelId, Part } from '../../engine';
import type { Vec3 } from '../../engine/geometry';
import { colorsFor, finishOf, INK, type Finish } from '../appearance';
import { explodeOffset, framing, VIEWS, type ViewId } from './arrange';
import Sizes from './Sizes';
import { solidGeometry } from './solids';

export interface CameraHandle {
  orbit(right: number, up: number): void;
  zoom(factor: number): void;
  show(view: ViewId): void;
}

interface Props {
  layout: Layout;
  model: ModelId;
  parts: readonly Part[];
  runInside: Layout['facts']['runInside'];
  visible: ReadonlySet<string>;
  selected: ReadonlySet<string>;
  color: Design['color'];
  view: ViewId;
  exploded: number;
  sizes: boolean;
  person: boolean;
  hens: boolean;
  camera: Ref<CameraHandle>;
  onSelect(part: Part | null): void;
}

const HIGHLIGHT = '#f2a81d';
/** Just under zero, so pavers set flush with the ground still show. */
const GROUND_Z = -0.3;
/** A press that moves farther than this many pixels is a drag, not a click. */
const CLICK_SLOP = 5;

/** Engine axes (Z up) to three.js axes (Y up). */
const toWorld = ([x, y, z]: Vec3): Vec3 => [x, z, -y];

export default function Scene(props: Props) {
  const pressed = useRef({ x: 0, y: 0 });
  return (
    <Canvas
      flat
      shadows
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ fov: 35, near: 4, far: 4000, position: [300, 200, 400] }}
      onPointerDownCapture={(e) => (pressed.current = { x: e.clientX, y: e.clientY })}
      onPointerMissed={(e) => {
        const { x, y } = pressed.current;
        if (Math.hypot(e.clientX - x, e.clientY - y) <= CLICK_SLOP) props.onSelect(null);
      }}
    >
      <color attach="background" args={['#e8eee6']} />
      <hemisphereLight args={['#ffffff', '#b9b39f', 1.9]} />
      <Sun {...props} />
      <Camera {...props} />
      <group rotation-x={-Math.PI / 2}>
        <Coop {...props} />
        {props.sizes && <Sizes layout={props.layout} />}
        {props.person && <Person position={[-34, -30, 0]} />}
        {props.hens &&
          FLOCK.map(({ color, turn, yard, run }) => (
            <Hen key={color} position={henSpot(yard, run, props.runInside)} {...{ turn, color }} />
          ))}
        <mesh position={[96, 24, GROUND_Z]} receiveShadow>
          <circleGeometry args={[1200, 64]} />
          <meshLambertMaterial color="#a9bb8c" />
        </mesh>
      </group>
    </Canvas>
  );
}

/** Where each hen stands: loose in the yard, or as a share of the way across the run. */
const FLOCK = [
  { color: '#a5562b', turn: 2.4, yard: [124, 6], run: [0.22, 0.3] },
  { color: '#f3ede0', turn: 0.5, yard: [24, -34], run: [0.55, 0.14] },
  { color: '#3d3735', turn: 3.5, yard: [58, -44], run: [0.84, 0.36] },
] as const;

function henSpot(
  yard: readonly [number, number],
  run: readonly [number, number],
  inside: Props['runInside'],
): Vec3 {
  if (!inside) return [...yard, 0];
  const [x0, x1, y0, y1] = inside;
  return [x0 + run[0] * (x1 - x0), y0 + run[1] * (y1 - y0), 0];
}

/** Lights the coop from the front right, with shadows wide enough for it pulled apart. */
function Sun({ model, parts }: Props) {
  const target = useMemo(() => new Object3D(), []);
  const { center, radius } = useMemo(() => framing(model, parts, 1), [model, parts]);
  const reach = Math.ceil(radius * 1.35);
  return (
    <group position={toWorld([center[0], center[1], 0])}>
      <primitive object={target} />
      <directionalLight
        // The shadow camera only reads its limits when it is made.
        key={reach}
        target={target}
        position={[180, 320, 240].map((v) => (v * reach) / 220) as [number, number, number]}
        intensity={1.9}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-near={10}
        shadow-camera-far={reach * 4}
        shadow-bias={-0.0008}
        shadow-normalBias={0.4}
      />
    </group>
  );
}

function Camera({ model, parts, exploded, view, sizes, camera }: Props) {
  const controls = useRef<CameraControls>(null);
  const lens = useThree((s) => s.camera) as PerspectiveCamera;
  const aspect = useThree((s) => s.size.width / s.size.height);
  const fit = framing(model, parts, exploded);
  // Stand back a little so the size lines fit too.
  const latest = { center: fit.center, radius: fit.radius * (sizes ? 1.18 : 1) };
  // Same numbers, same object: a new color must not move the camera.
  const reach = useMemo(() => latest, [latest.radius, ...latest.center]);

  /** Distance at which the whole coop fits, whichever way the window is shaped. */
  const distance = (radius: number) => {
    const vertical = (lens.fov * Math.PI) / 360;
    const horizontal = Math.atan(Math.tan(vertical) * aspect);
    return (radius * 0.92) / Math.sin(Math.min(vertical, horizontal));
  };
  const smooth = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const show = (id: ViewId, animate: boolean) => {
    const { from } = VIEWS[id];
    const scale = distance(reach.radius) / Math.hypot(...from);
    const at = reach.center.map((c, i) => c + from[i]! * scale) as unknown as Vec3;
    void controls.current?.setLookAt(...toWorld(at), ...toWorld(reach.center), animate);
  };

  useImperativeHandle(camera, () => ({
    orbit: (right, up) => void controls.current?.rotate(right, -up, smooth()),
    zoom: (factor) => {
      const c = controls.current;
      if (c) void c.dollyTo(c.distance / factor, smooth());
    },
    show: (id) => show(id, smooth()),
  }));

  // Place the camera once at the start and again when the window changes shape.
  useEffect(() => show(view, false), [aspect]);

  // Keep the user's angle and zoom while the coop spreads apart.
  const last = useRef(reach);
  useEffect(() => {
    const c = controls.current;
    if (!c || last.current === reach) return;
    void c.moveTo(...toWorld(reach.center), false);
    void c.dollyTo((c.distance * reach.radius) / last.current.radius, false);
    last.current = reach;
  }, [reach]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={40}
      maxDistance={1600}
      maxPolarAngle={Math.PI / 2 - 0.01}
    />
  );
}

interface Solid {
  part: Part;
  finish: Finish;
  geometry: BufferGeometry;
  edges: BufferGeometry;
}

function Coop({ model, parts, visible, selected, color, exploded, onSelect }: Props) {
  const solids = useMemo<Solid[]>(
    () =>
      parts.map((part) => {
        const geometry = solidGeometry(part.shape);
        return {
          part,
          finish: finishOf(part),
          geometry,
          edges: new EdgesGeometry(geometry, 20),
        };
      }),
    [parts],
  );
  useEffect(
    () => () =>
      solids.forEach((s) => {
        s.geometry.dispose();
        s.edges.dispose();
      }),
    [solids],
  );

  const colors = colorsFor(color, model);
  const textures = useTextures();
  const click = (event: ThreeEvent<MouseEvent>, part: Part) => {
    if (event.delta > CLICK_SLOP) return;
    event.stopPropagation();
    onSelect(part);
  };

  return solids.map(({ part, finish, geometry, edges }) => {
    const chosen = selected.has(part.id);
    if (!chosen && !visible.has(part.id)) return null;
    const texture = chosen ? undefined : textures[finish];
    const seeThrough = finish === 'mesh' || finish === 'glass';
    return (
      <group key={part.id} position={explodeOffset(model, part.assembly, exploded)}>
        <mesh
          geometry={geometry}
          castShadow={!seeThrough}
          receiveShadow
          renderOrder={chosen ? 2 : 0}
          onClick={(e) => click(e, part)}
        >
          <meshLambertMaterial
            // three.js only picks up a texture being added or removed on a new material.
            key={`${chosen}-${Boolean(texture)}`}
            color={chosen ? HIGHLIGHT : colors[finish]}
            map={texture ?? null}
            transparent={seeThrough || chosen}
            opacity={chosen ? 0.9 : finish === 'mesh' ? 0.4 : finish === 'glass' ? 0.75 : 1}
            // A chosen part shows through whatever is in front of it.
            depthTest={!chosen}
          />
        </mesh>
        <lineSegments geometry={edges} renderOrder={chosen ? 3 : 1} raycast={() => null}>
          <lineBasicMaterial
            key={String(chosen)}
            color={INK}
            transparent
            opacity={chosen ? 1 : 0.45}
            depthTest={!chosen}
          />
        </lineSegments>
      </group>
    );
  });
}

/** Repeating lines for siding grooves, roof ribs and shingle rows. */
function useTextures(): Partial<Record<Finish, CanvasTexture>> {
  const textures = useMemo(() => {
    const grooves = lines({ every: 8, width: 0.05, dark: 0.55, across: false });
    return {
      siding: grooves,
      doors: grooves,
      metal: lines({ every: 2.67, width: 0.4, dark: 0.82, across: false }),
      pvc: lines({ every: 2.67, width: 0.4, dark: 0.88, across: false }),
      shingle: lines({ every: 5.6, width: 0.1, dark: 0.6, across: true }),
    };
  }, []);
  useEffect(() => () => Object.values(textures).forEach((t) => t.dispose()), [textures]);
  return textures;
}

function lines(o: { every: number; width: number; dark: number; across: boolean }) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#fff';
  pen.fillRect(0, 0, 64, 64);
  const shade = Math.round(o.dark * 255);
  pen.fillStyle = `rgb(${shade} ${shade} ${shade})`;
  if (o.across) pen.fillRect(0, 0, 64, 64 * o.width);
  else pen.fillRect(0, 0, 64 * o.width, 64);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(1 / o.every, 1 / o.every);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** 5 ft 8 in tall. */
function Person({ position }: { position: Vec3 }) {
  const material = <meshLambertMaterial color="#6d7f8d" />;
  return (
    <group position={position}>
      <mesh position={[0, 0, 63]} castShadow raycast={() => null}>
        <sphereGeometry args={[5, 24, 16]} />
        {material}
      </mesh>
      <mesh position={[0, 0, 44]} rotation-x={Math.PI / 2} castShadow raycast={() => null}>
        <capsuleGeometry args={[7.5, 13, 8, 24]} />
        {material}
      </mesh>
      {[-3.8, 3.8].map((x) => (
        <mesh
          key={x}
          position={[x, 0, 17]}
          rotation-x={Math.PI / 2}
          castShadow
          raycast={() => null}
        >
          <capsuleGeometry args={[3.4, 27.2, 6, 16]} />
          {material}
        </mesh>
      ))}
    </group>
  );
}

/** About 17 in tall, a standard laying hen. */
function Hen({ position, turn, color }: { position: Vec3; turn: number; color: string }) {
  const feathers = <meshLambertMaterial color={color} />;
  const legs = <meshLambertMaterial color="#d99a2b" />;
  const red = <meshLambertMaterial color="#c2281d" />;
  return (
    <group position={position} rotation-z={turn}>
      <mesh position={[0, 0, 8.6]} scale={[1.35, 0.9, 1]} castShadow raycast={() => null}>
        <sphereGeometry args={[4.4, 24, 16]} />
        {feathers}
      </mesh>
      <mesh position={[-5.8, 0, 11.6]} rotation-y={-0.7} castShadow raycast={() => null}>
        <coneGeometry args={[2.6, 7, 16]} />
        {feathers}
      </mesh>
      <mesh
        position={[4.6, 0, 11.6]}
        rotation={[Math.PI / 2, 0, -0.35]}
        castShadow
        raycast={() => null}
      >
        <capsuleGeometry args={[1.7, 4, 6, 16]} />
        {feathers}
      </mesh>
      <mesh position={[5.6, 0, 15]} castShadow raycast={() => null}>
        <sphereGeometry args={[1.9, 16, 12]} />
        {feathers}
      </mesh>
      <mesh position={[5.5, 0, 16.9]} scale={[1.5, 0.35, 0.9]} raycast={() => null}>
        <sphereGeometry args={[1.1, 12, 8]} />
        {red}
      </mesh>
      <mesh position={[8, 0, 14.8]} rotation-z={-Math.PI / 2} raycast={() => null}>
        <coneGeometry args={[0.6, 1.8, 10]} />
        {legs}
      </mesh>
      {[-1.6, 1.6].map((y) => (
        <mesh key={y} position={[0.4, y, 2.4]} rotation-x={Math.PI / 2} raycast={() => null}>
          <cylinderGeometry args={[0.35, 0.35, 4.8, 8]} />
          {legs}
        </mesh>
      ))}
    </group>
  );
}
