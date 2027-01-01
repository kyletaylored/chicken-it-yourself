import { formatInches, type Layout, type Part } from '../../../engine';
import { bounds, type Vec3 } from '../../../engine/geometry';
import { plural } from '../../text';
import {
  FRONT,
  isIn,
  type Draft,
  chickenDoor,
  DOOR_BEDDING,
  DOOR_NEEDS,
  TIGHTEN,
  BOLTS,
  CLIPPED,
  SHUTTERS,
} from './shared';

const inches = formatInches;
const named = (parts: readonly Part[], name: string) => parts.filter((p) => p.name === name);

/** Lowest and highest coordinate of a group of parts along an axis. */
function reach(parts: readonly Part[], axis: 0 | 1 | 2): [number, number] {
  const all = parts.map((p) => bounds(p.shape));
  return [Math.min(...all.map((b) => b.min[axis]!)), Math.max(...all.map((b) => b.max[axis]!))];
}

export interface Walls {
  /** The two full-length walls with level tops, and the two with sloping tops between them. */
  long: readonly [string, string];
  sloped: readonly [string, string];
}
export const RIDGE_ACROSS: Walls = { long: ['front', 'back'], sloped: ['left', 'right'] };

export function floorStep({ design, parts }: Layout): Draft {
  const vinyl = design.floor === 'vinyl';
  const two = named(parts, 'Deck plywood').length > 1;
  return {
    id: 'floor',
    title: 'Lay the floor',
    adds: (p) => p.assembly === 'deck' && p.layer === 'floor',
    needs: [
      'Drill',
      '1-5/8 in screws',
      ...(vinyl ? ['utility knife', 'notched trowel', 'vinyl adhesive'] : []),
    ],
    how: [
      two
        ? 'Line the two sheets up with the frame, butted together. Screw them down every 6 in around the edges and every 12 in along the joists.'
        : 'Line the plywood up with the frame. Screw it down every 6 in around the edge and every 12 in along the joists.',
      'Draw a line 3-1/2 in from every edge. The walls stand outside it.',
      ...(vinyl
        ? [
            'Glue the vinyl down inside the lines, then cover it with cardboard until the coop is done.',
          ]
        : []),
    ],
    check: 'The plywood is flush with the frame on all four sides, and no screw heads stick up.',
  };
}

/** Mesh under the floor, which the siding will lap, so it goes on before any wall stands. */
export function underSteps({ parts }: Layout): Draft[] {
  const under = named(parts, 'Under-coop mesh');
  if (!under.length) return [];
  const one = under.length === 1;
  return [
    {
      id: 'under',
      title: 'Close in under the floor',
      adds: (p) => p.name === 'Under-coop mesh',
      from: one ? FRONT : [-1, -0.75, 0.55],
      needs: ['Tin snips', 'gloves', 'drill', 'mesh screws and washers'],
      how: [
        one
          ? 'The run will meet the right side of the coop. Cover the space under the floor on that side with hardware cloth, from the ground up onto the frame.'
          : 'Cover the space under the floor on the front, back and left with hardware cloth, from the ground up onto the frame. Leave the right side open to the run.',
        'Put a screw and washer every 4 in.',
        ...(one
          ? []
          : [
              'Let the front and back strips run past the right legs. Fasten those ends when the run goes up.',
            ]),
        `Do this now. The siding will cover the top edge of the mesh.`,
      ],
      check: 'You cannot pull the mesh away from the frame by hand.',
    },
  ];
}

export function standStep({ parts }: Layout, { long, sloped }: Walls): Draft {
  const walls = isIn(...[...long, ...sloped].map((w) => `wall-${w}`));
  const [a, b] = long;
  const [, high] = reach(
    parts.filter((p) => / (plate)$/.test(p.name) && p.assembly === `wall-${b}`),
    a === 'front' ? 1 : 0,
  );
  return {
    id: 'stand',
    title: 'Stand the walls',
    places: walls,
    needs: ['A helper', 'level', 'clamps', '3 in screws', '1-5/8 in screws'],
    how: [
      `Stand the ${b} wall on the floor, flush with its edge, with the siding hanging down over the frame. Brace it with a scrap board, then do the ${a} wall.`,
      `Push the ${sloped[0]} and ${sloped[1]} walls in between them from outside. Their siding covers the ends of the ${a} and ${b} walls.`,
      'Screw every bottom plate through the floor into the frame, every 12 in.',
      `At each corner, screw the two studs together every 12 in. Then screw the ${sloped[0]} and ${sloped[1]} siding to the ${a} and ${b} walls, and the bottom edge of all the siding to the floor frame.`,
    ],
    check: `The walls are plumb, and the ${a} and ${b} walls are ${inches(high)} apart, outside to outside, at both ends and the middle.`,
  };
}

export function trimStep(
  { design, parts }: Layout,
  { long, sloped }: Walls,
  corners = `Put up the corner boards. The ones on the ${long[0]} and ${long[1]} cover the edges of the ones on the ${sloped[0]} and ${sloped[1]}.`,
): Draft {
  const { count, type } = design.windows;
  const shutters = named(parts, 'Shutter').length;
  const top = parts.find((p) => p.assembly.startsWith('trim-') && p.name === 'Door trim');
  const rip = top && reach([top], 2)[1] - reach([top], 2)[0];
  return {
    id: 'trim',
    title: `Stain the siding, then fit the ${count ? 'windows and trim' : 'trim'}`,
    adds: (p) => /^(windows|trim)-/.test(p.assembly),
    needs: [
      'Brush or roller',
      'stain',
      'caulk gun',
      'drill',
      '1-5/8 in screws',
      ...(shutters
        ? [
            `${2 * shutters} small hinges`,
            plural(shutters, 'barrel bolt with a spring clip', 'barrel bolts with spring clips'),
          ]
        : []),
    ],
    how: [
      'Stain the siding, bottom edges and cut edges first. Let it dry.',
      ...(!count
        ? []
        : type === 'slider'
          ? [
              "Screw hardware cloth over each window opening from the inside. A window screen won't stop a raccoon.",
              "Run caulk behind the window's flange along the top and sides, not the bottom. Screw the window on, then put its trim around it.",
            ]
          : [SHUTTERS]),
      `${corners}${
        parts.some((p) => p.name === 'Corner trim' && p.note)
          ? ' Notch the board that meets the nest box, as the picture shows.'
          : ''
      }`,
      ...(top
        ? [
            rip! < 3.4
              ? `Rip the board above the doors to ${inches(rip!)} wide and put it up.`
              : `Put up the board above the ${parts.filter((p) => p.name === 'Access door').length > 1 ? 'doors' : 'door'}.`,
          ]
        : []),
      'Caulk where trim meets siding, except along the bottom.',
    ],
    check: count
      ? "Every window opens, and you can't push a finger past the mesh at any edge."
      : 'No bare siding edges show at the corners.',
  };
}

export function insideStep({ parts }: Layout): Draft {
  const cleats = named(parts, 'Roost cleat');
  const floor = reach(named(parts, 'Deck plywood'), 2)[1];
  const height = reach(cleats, 2)[1] - floor;
  const roosts = named(parts, 'Roost').length;
  const ends = bounds(cleats[0]!.shape);
  const sides = ends.max[0]! - ends.min[0]! < 2;
  const pop = named(parts, 'Automatic chicken door')[0]!.assembly.replace('pop-door-', '');
  const ramp = parts.some((p) => p.assembly === 'ramp');
  const where = parts.some((p) => p.assembly === 'partition') ? 'partition' : `${pop} wall`;
  return {
    id: 'inside',
    title: ramp ? 'Fit the roost, chicken door and ramp' : 'Fit the roosts and chicken door',
    adds: isIn('roost', 'ramp', `pop-door-${pop}`),
    from: [-0.6, -1, 0.9],
    hides: (p) =>
      p.assembly.startsWith('roof') ||
      isIn(
        'wall-front',
        'wall-left',
        'windows-front',
        'windows-left',
        'trim-front',
        'trim-left',
      )(p) ||
      isIn('doors', 'nests-left', 'run-front', 'gate', 'run-top')(p),
    needs: ['Drill', 'level', '3 in screws', '1-5/8 in screws', DOOR_NEEDS],
    how: [
      sides
        ? `On the left and right walls, screw a cleat ${
            ends.min[1]! < 5
              ? 'across the two studs nearest the front'
              : 'from the stud in the middle to the back corner'
          }, with its top ${inches(height)} above the floor.`
        : `Screw a cleat to the front and back walls, from the corner to the stud in the middle, with its top ${inches(height)} above the floor.`,
      roosts > 1
        ? 'Rest the roosts on them, wide face up, and screw them down from above. Round their top edges with sandpaper first.'
        : 'Rest the roost on them, wide face up, and screw it down from above. Round its top edges with sandpaper first.',
      ...chickenDoor(where),
      ...(ramp
        ? ['Screw the cleats to the ramp, then hook or hinge its top under the chicken door.']
        : []),
    ],
    check:
      roosts > 1
        ? 'Push down hard on the middle of each roost. Nothing moves.'
        : 'Push down hard on the middle of the roost. Nothing moves.',
  };
}

/** The add-on run: 4x6 ft panels, then a mesh top, a gate and an apron. */
export function addOnRunSteps({ design, parts, facts }: Layout): Draft[] {
  const { run } = design;
  // The other four hold the coop.
  const anchors = (facts.anchors ?? 0) - 4;
  if (run.kind === 'none') return [];
  const attached = run.kind === 'attached';
  const panels = named(parts, 'Run panel mesh').length;
  const width = reach(parts.filter(isIn('run-right')), 1);
  const wide = width[1] - width[0];
  const left = parts.some((p) => p.assembly === 'run-left');
  return [
    {
      id: 'run',
      title: 'Build the run',
      adds: isIn('run', 'run-front', 'run-back', 'run-left', 'run-right'),
      needs: [
        'A helper',
        'drill',
        'level',
        'string line',
        'tin snips',
        'gloves',
        '3 in screws',
        'mesh screws and washers',
        plural(anchors, 'ground anchor'),
      ],
      how: [
        `Set the ${panels} run pavers flush with the ground and level with each other, along a string line.`,
        `Screw ${panels} panels together flat on the ground: two rails, two uprights and a mid rail. Cover the outside with hardware cloth, with a screw and washer every 4 in.`,
        'The first front panel is the gate panel. Add its gate post, set the mid rail over the opening and cut the mesh out of it.',
        'Stand the panels on the pavers and screw them to each other. The end panels cover the ends of the front and back ones.',
        ...(!attached
          ? ['The run stands on its own, with two panels across each end.']
          : left
            ? [
                "The coop closes the back half of the near end. Screw one panel across the front half, and the run to the coop's corner boards.",
              ]
            : [
                "The coop's wall closes the near end. Screw the front and back panels to its corner boards.",
              ]),
        `Put in ${anchors} ground anchors along the run, the last two at the far corners, and strap them to the bottom rails.`,
      ],
      check: `The run is ${inches(wide)} wide, outside to outside, and both diagonals measure ${inches(Math.hypot(run.length, wide))}.`,
    },
    {
      id: 'gate',
      title: 'Close in the run',
      adds: isIn('gate', 'run-top', 'apron'),
      needs: [
        'A helper',
        'ladder',
        'tin snips',
        'gloves',
        'drill',
        '3 in screws',
        'mesh screws and washers',
        'two 6 in T-hinges',
        BOLTS,
      ],
      how: [
        'Roll the hardware cloth across the top of the run, one strip to each panel length.',
        'Screw the top joists across the run on top of it, one at each end and one over each joint.',
        'Screw the gate together flat: two stiles, three rails and the brace, which runs from the bottom hinge up to the latch side. Check that it is square, cover it with hardware cloth, hang it and add both bolts.',
        'Lay a 24 in strip flat on the ground around the outside. Screw its inner edge to the bottom rails, and cover it with soil or stones. It stops anything that digs.',
      ],
      check: 'The gate closes with no gap wider than 1/2 in.',
    },
  ];
}

export function lastStep(from: Vec3): Draft {
  return {
    id: 'last',
    title: 'Check it before the hens move in',
    from,
    needs: ['Flashlight', 'tape measure', 'a hose'],
    how: [
      'Shut everything and look for light from inside. Close any gap over 1/2 in with hardware cloth.',
      'Run your hand over the inside for screw tips and wire ends.',
      'Spray the roof, windows and nest box lid with a hose, then look for drips.',
      TIGHTEN,
      DOOR_BEDDING,
    ],
    check: CLIPPED,
  };
}
