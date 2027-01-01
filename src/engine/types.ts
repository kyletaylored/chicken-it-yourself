import type { Design, ModelId } from './design';
import type { Vec3 } from './geometry';

/** All dimensions are inches. X runs along the front, Y front to back, Z up from the ground. */
export type Axis = 'x' | 'y' | 'z';
export type Point = readonly [number, number];

/**
 * Every part is a flat profile pushed along one axis. The profile's two coordinates are the
 * remaining axes in x, y, z order: (y, z) for an x prism, (x, z) for y, (x, y) for z.
 */
export interface Prism {
  axis: Axis;
  from: number;
  to: number;
  profile: readonly Point[];
  holes?: readonly (readonly Point[])[];
}

export type LumberMaterial =
  'SPF-2x3' | 'SPF-2x4' | 'SPF-2x6' | 'PT-2x4' | 'PT-4x4' | 'PINE-1x4' | 'PINE-1x2';
export type CutMaterial = LumberMaterial | 'T111-19/32';
export type Material =
  | CutMaterial
  | 'PLY-23/32'
  | 'CDX-15/32'
  | 'HC'
  | 'METAL'
  | 'SHINGLE'
  | 'FLASHING'
  | 'RUBBER'
  | 'VINYL'
  | 'WINDOW'
  | 'GLASS'
  | 'ACRYLIC'
  | 'VENT'
  | 'AUTODOOR'
  | 'STEEL'
  | 'PAVER';

export type Layer = 'frame' | 'siding' | 'roof' | 'mesh' | 'floor' | 'fixture';

/** Parts that are built, moved and shown together. */
export type Assembly =
  | 'base'
  | 'deck'
  | `wall-${'front' | 'back' | 'left' | 'right'}`
  | 'partition'
  | 'doors'
  | `windows-${'front' | 'back' | 'left' | 'right'}`
  | `trim-${'front' | 'back' | 'left' | 'right'}`
  | `nests-${'front' | 'back' | 'left' | 'right'}`
  | `pop-door-${'front' | 'back' | 'left' | 'right'}`
  | 'ramp'
  | 'roost'
  | 'roof-frame'
  | 'roof'
  /** Part of a roof that lifts up. */
  | 'hatch'
  | 'porch'
  /** Pavers under a run. */
  | 'run'
  | `run-${'front' | 'back' | 'left' | 'right' | 'top'}`
  | 'gate'
  | 'apron';

/** How a part is obtained, which decides how it is counted. */
export type Source =
  /** Cut to length from a board or a full-width siding sheet. */
  | { kind: 'cut'; length: number }
  /** Cut from a shared blank; parts with the same blank id produce one cut. */
  | { kind: 'blank'; id: string; name: string; length: number }
  /** The piece removed from another part. Costs nothing. */
  | { kind: 'cut-out'; from: string }
  /** Bought by area or count; see takeoff/items.ts. */
  | { kind: 'item' };

export interface Part {
  id: string;
  /** Cut-list name shared by identical parts. */
  name: string;
  assembly: Assembly;
  material: Material;
  source: Source;
  shape: Prism;
  layer: Layer;
  /** False for thin or lapped goods (mesh, roofing panels, vinyl) that may touch other parts. */
  solid: boolean;
  note?: string;
  /** Id of the part this one comes attached to, such as the glass in a bought window. */
  unit?: string;
}

/** Quantities the item rules need that are not visible in the parts themselves. */
export interface CoopFacts {
  model: ModelId;
  coopFloorSqFt: number;
  /** The part of it hens can stand up in, where a roof comes down to the floor. */
  flockFloorSqFt?: number;
  /** Sheets of floor plywood, where counting by area comes up short. */
  floorSheets?: number;
  /** Coop plus any attached or built-in run. */
  footprintSqFt: number;
  /** Run the flock can always reach; 0 without a run or with a detached one. */
  runSqFt: number;
  roofLengthIn: number;
  roofWidthIn: number;
  /** Inches the roof rises for every 12 across. */
  roofRise: 3 | 4 | 9 | 12 | 24;
  sidingSqFt: number;
  roostInches: number;
  nestBoxes: number;
  hardwareClothFt: number;
  /** Length down the slope of the roofing a nest lid takes, as wide as the coop's own panels. */
  lidRoofIn?: number;
  /** Screw-in anchors that tie the coop down. */
  anchors?: number;
  /** Inside of the run, if there is one: left, right, front, back. */
  runInside?: readonly [number, number, number, number];
}

/** A door, lid or gate, and how it opens. */
export interface Move {
  id: string;
  /** Such as "Nest box lid". */
  name: string;
  partIds: string[];
  /** Turns by `degrees` around the line through `at` along `about`, by the right-hand rule. */
  turn?: { at: Vec3; about: Vec3; degrees: number };
  /** Or slides this far. */
  slide?: Vec3;
}

export interface Layout {
  design: Design;
  parts: Part[];
  moves: Move[];
  facts: CoopFacts;
}
