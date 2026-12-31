import { CameraControls } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useImperativeHandle, useMemo, useRef, type ReactNode, type Ref } from 'react';
import {
  BackSide,
  BufferAttribute,
  CanvasTexture,
  Color,
  EdgesGeometry,
  type Group,
  Object3D,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  type BufferGeometry,
  type PerspectiveCamera,
  Vector3,
} from 'three';
import type { Design, Layout, ModelId, Move, Part } from '../../engine';
import type { Vec3 } from '../../engine/geometry';
import { colorsFor, finishOf, INK, type Finish } from '../appearance';
import { explodeOffset, framing, VIEWS, type ViewId, henSpots } from './arrange';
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
  visible: ReadonlySet<string>;
  selected: ReadonlySet<string>;
  color: Design['color'];
  view: ViewId;
  exploded: number;
  sizes: boolean;
  person: boolean;
  hens: boolean;
  camera: Ref<CameraHandle>;
  moves: readonly Move[];
  /** Ids of the doors that are open. */
  open: ReadonlySet<string>;
  /** Clicking a door opens it, instead of telling what the part is. */
  opens: boolean;
  onOpen(id: string): void;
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
      camera={{ fov: 35, near: 4, far: 6000, position: [300, 200, 400] }}
      onPointerDownCapture={(e) => (pressed.current = { x: e.clientX, y: e.clientY })}
      onPointerMissed={(e) => {
        const { x, y } = pressed.current;
        if (Math.hypot(e.clientX - x, e.clientY - y) <= CLICK_SLOP) props.onSelect(null);
      }}
    >
      <hemisphereLight args={['#e9f1fb', '#d3cfbd', 2.05]} />
      <Sun {...props} />
      <Camera {...props} />
      <group rotation-x={-Math.PI / 2}>
        <Coop {...props} />
        {props.sizes && <Sizes layout={props.layout} />}
        {props.person && <Person position={[-34, -30, 0]} />}
        {props.hens && henSpots(props.layout).map((hen) => <Hen key={hen.color} {...hen} />)}
        <Yard />
      </group>
      <Sky />
    </Canvas>
  );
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
        color="#fff5e2"
        intensity={2.35}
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
        shadow-radius={2.5}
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

const smooth = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Seconds a door takes to open. */
const OPENING_TIME = 0.8;

/** Turns or slides what is inside it to where it is when open. */
function Moving({ move, open, children }: { move: Move; open: boolean; children: ReactNode }) {
  const group = useRef<Group>(null);
  const share = useRef(open ? 1 : 0);
  const resting = useRef(true);
  const { turn, slide } = move;
  const about = useMemo(() => new Vector3(...(turn?.about ?? [0, 0, 1])), [turn]);
  useFrame(({ invalidate }, delta) => {
    const g = group.current;
    if (!g) return;
    const goal = open ? 1 : 0;
    // After a rest, the first frame counts all the time since the last one.
    const step = smooth() ? (resting.current ? 1 / 60 : delta) / OPENING_TIME : 1;
    const now = share.current;
    share.current = goal > now ? Math.min(goal, now + step) : Math.max(goal, now - step);
    const at = share.current;
    const eased = at * at * (3 - 2 * at);
    if (turn) g.quaternion.setFromAxisAngle(about, (eased * turn.degrees * Math.PI) / 180);
    if (slide) g.position.set(...slide).multiplyScalar(eased);
    resting.current = at === goal;
    if (at !== goal) invalidate();
  });
  const at = turn?.at ?? ([0, 0, 0] as const);
  return (
    <group position={at}>
      <group ref={group}>
        <group position={at.map((v) => -v) as unknown as Vec3}>{children}</group>
      </group>
    </group>
  );
}

interface Solid {
  part: Part;
  finish: Finish;
  geometry: BufferGeometry;
  edges: BufferGeometry;
}

function Coop(props: Props) {
  const { model, parts, visible, selected, color, exploded, moves, open, opens } = props;
  const doors = useMemo(
    () => new Map(moves.flatMap((m) => m.partIds.map((id) => [id, m] as const))),
    [moves],
  );
  const canvas = useThree((s) => s.gl.domElement);
  useEffect(() => () => void (canvas.style.cursor = ''), [canvas, opens]);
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
    const door = opens && doors.get(part.id);
    if (door) props.onOpen(door.id);
    else props.onSelect(part);
  };

  return solids.map(({ part, finish, geometry, edges }) => {
    const chosen = selected.has(part.id);
    if (!chosen && !visible.has(part.id)) return null;
    const texture = chosen ? undefined : textures[finish];
    const seeThrough = finish === 'mesh' || finish === 'glass';
    const door = doors.get(part.id);
    const solid = (
      <>
        <mesh
          geometry={geometry}
          castShadow={!seeThrough}
          receiveShadow
          renderOrder={chosen ? 2 : 0}
          onClick={(e) => click(e, part)}
          onPointerOver={(e) => {
            // Only what is in front counts, not a door behind it.
            e.stopPropagation();
            canvas.style.cursor = opens && door ? 'pointer' : '';
          }}
          onPointerOut={() => (canvas.style.cursor = '')}
        >
          <meshLambertMaterial
            // three.js only picks up a texture being added or removed on a new material.
            key={`${chosen}-${Boolean(texture)}`}
            color={chosen ? HIGHLIGHT : colors[finish]}
            map={texture ?? null}
            transparent={seeThrough || chosen}
            opacity={chosen ? 0.9 : finish === 'mesh' ? 0.2 : finish === 'glass' ? 0.75 : 1}
            // A chosen part shows through whatever is in front of it.
            depthTest={!chosen}
          />
        </mesh>
        <lineSegments geometry={edges} renderOrder={chosen ? 3 : 1} raycast={() => null}>
          <lineBasicMaterial
            key={String(chosen)}
            color={INK}
            transparent
            opacity={chosen ? 1 : 0.2}
            depthTest={!chosen}
          />
        </lineSegments>
      </>
    );
    return (
      <group key={part.id} position={explodeOffset(model, part.assembly, exploded)}>
        {door ? (
          <Moving move={door} open={open.has(door.id)}>
            {solid}
          </Moving>
        ) : (
          solid
        )}
      </group>
    );
  });
}

/** Siding grooves, roof ribs, shingle rows and wood grain, drawn once and repeated. */
function useTextures(): Partial<Record<Finish, CanvasTexture>> {
  const textures = useMemo(() => {
    const siding = tile(48, 48, (x, y) => {
      const inGroove = x % 8 < 0.35;
      const edge = x % 8 < 0.8 ? 0.9 : 1;
      return inGroove ? 0.52 : edge * (0.97 + 0.03 * grain(x, y));
    });
    const wood = tile(24, 48, (x, y) => 0.92 + 0.08 * grain(x, y));
    // Light falls off the side of each rib, so the panel looks bent and not striped.
    const metal = tile(2.67, 2.67, (x) => 0.86 + 0.14 * Math.sin((x / 2.67) * 2 * Math.PI));
    const shingle = tile(36, 22.4, (x, y) => {
      const row = Math.floor(y / 5.6);
      const tab = Math.floor((x + (row % 2) * 6) / 12) % 3;
      if (y % 5.6 < 0.45) return 0.6;
      return 0.84 + 0.16 * speckle(tab, row) - 0.08 * speckle(x * 9, y * 9);
    });
    return { siding, doors: siding, metal, shingle, lumber: wood, treated: wood, plywood: wood };
  }, []);
  useEffect(() => () => Object.values(textures).forEach((t) => t.dispose()), [textures]);
  return textures;
}

/** The same "random" number from 0 to 1 for the same place every time. */
const speckle = (x: number, y: number) => {
  const n = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
/** Fine streaks along a board. */
const grain = (x: number, y: number) => 0.6 * speckle(x * 7, y / 9) + 0.4 * speckle(x * 13, y / 3);

/** A repeating picture of `width` by `height` inches. `shade` runs from 0, black, to 1, white. */
function tile(width: number, height: number, shade: (x: number, y: number) => number) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d')!;
  const image = pen.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const x = ((i % size) / size) * width;
    const y = (1 - Math.floor(i / size) / size) * height;
    image.data.fill(shade(x, y) * 255, i * 4, i * 4 + 3);
    image.data[i * 4 + 3] = 255;
  }
  pen.putImageData(image, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(1 / width, 1 / height);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const HORIZON = '#e4eee6';
/** Farther than the camera can go. */
const YARD_RADIUS = 3000;

/** Mown grass that fades into the haze, so the yard has no edge. */
function Yard() {
  const { geometry, grass } = useMemo(() => {
    const geometry = new RingGeometry(0, YARD_RADIUS, 72, 40);
    const at = geometry.getAttribute('position');
    const colors = new Float32Array(at.count * 3);
    const [near, far, mixed] = [new Color('#9dbb74'), new Color(HORIZON), new Color()];
    for (let i = 0; i < at.count; i++) {
      const share = Math.hypot(at.getX(i), at.getY(i)) / YARD_RADIUS;
      mixed.lerpColors(near, far, Math.min(1, share * 1.35) ** 0.8).toArray(colors, i * 3);
    }
    geometry.setAttribute('color', new BufferAttribute(colors, 3));
    const grass = tile(90, 90, (x, y) => 0.9 + 0.1 * speckle(x * 2.4, y * 1.1));
    // The ring's own coordinates run from 0 to 1 over the whole yard, not in inches.
    grass.repeat.set((2 * YARD_RADIUS) / 90, (2 * YARD_RADIUS) / 90);
    return { geometry, grass };
  }, []);
  useEffect(
    () => () => {
      geometry.dispose();
      grass.dispose();
    },
    [geometry, grass],
  );
  return (
    <group position={[96, 24, GROUND_Z]}>
      <mesh geometry={geometry} raycast={() => null}>
        <meshBasicMaterial vertexColors map={grass} />
      </mesh>
      <mesh position={[0, 0, 0.1]} receiveShadow raycast={() => null}>
        <circleGeometry args={[1200, 48]} />
        <shadowMaterial color="#1d3a22" opacity={0.42} />
      </mesh>
      {TREES.map(([turn, away, size]) => (
        <group
          key={turn}
          position={[Math.cos(turn) * away, Math.sin(turn) * away, 0]}
          scale={size}
          rotation-z={turn * 7}
        >
          {CROWN.map((at, i) => (
            <mesh key={i} position={at} scale={[1, 1, 0.92]} raycast={() => null}>
              <sphereGeometry args={[0.62, 20, 14]} />
              <meshBasicMaterial color={['#b9d0b0', '#c3d8bb', '#b1caa9'][i]!} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/** Three round clumps make a tree. */
const CROWN: Vec3[] = [
  [0, 0, 0.5],
  [0.55, 0.2, 0.3],
  [-0.45, -0.3, 0.35],
];
/** A loose ring of trees beyond the camera's reach: direction, distance and size. */
const TREES = Array.from({ length: 60 }, (_, i) => {
  const [a, b, c] = [speckle(i, 1), speckle(i, 2), speckle(i, 3)];
  return [(i + a * 0.8) * (Math.PI / 30), 2000 + b * 600, 70 + c * 110] as const;
});

function Sky() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 512;
    const pen = canvas.getContext('2d')!;
    const fade = pen.createLinearGradient(0, 0, 0, 512);
    fade.addColorStop(0, '#8fc0dc');
    fade.addColorStop(0.36, '#b9dae6');
    fade.addColorStop(0.5, HORIZON);
    fade.addColorStop(1, HORIZON);
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 4, 512);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh raycast={() => null}>
      <sphereGeometry args={[3300, 32, 24]} />
      <meshBasicMaterial map={texture} side={BackSide} depthWrite={false} />
    </mesh>
  );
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
