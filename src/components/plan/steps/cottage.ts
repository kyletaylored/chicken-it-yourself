import { formatInches, type Layout, type Part } from '../../../engine';
import { bounds, type Vec3 } from '../../../engine/geometry';
import { plural } from '../../text';
import {
  BACK,
  flatRafter,
  FRONT,
  isIn,
  list,
  marks,
  ROOF_BOARDS,
  type Draft,
  type Steps,
  chickenDoor,
  DIG,
  DOOR_BEDDING,
  DOOR_NEEDS,
  HINGE_BLOCKS,
  TIGHTEN,
} from './shared';

const inches = formatInches;
const num = (n: number) => formatInches(n).replace(' in', '');
const pairs = (n: number) => (n === 1 ? 'a pair of hinges' : `${n} pairs of hinges`);
const named = (parts: readonly Part[], name: string) => parts.filter((p) => p.name === name);
const inWall = (parts: readonly Part[], wall: string, name: string) =>
  parts.some((p) => p.assembly === `wall-${wall}` && p.name === name);

/** Lowest and highest coordinate of a group of parts along an axis. */
function reach(parts: readonly Part[], axis: 0 | 1 | 2): [number, number] {
  const all = parts.map((p) => bounds(p.shape));
  return [Math.min(...all.map((b) => b.min[axis]!)), Math.max(...all.map((b) => b.max[axis]!))];
}

/** Where the studs, posts and cripples of a wall start, from the left or front of the coop. */
function studs(parts: readonly Part[], wall: string): string {
  const axis = wall === 'front' || wall === 'back' ? 0 : 1;
  const starts = parts
    .filter((p) => p.assembly === `wall-${wall}`)
    .filter((p) => /^(\w+ (stud|ridge post)( \d)?|Door cripple)$/.test(p.name))
    .filter((p) => !/^(Nest|Window)/.test(p.name))
    .map((p) => bounds(p.shape).min[axis]!);
  return `${list([...new Set(starts)].sort((a, b) => a - b).map(num))} in`;
}

export interface Walls {
  /** The two full-length walls with level tops, and the two with sloping tops between them. */
  long: readonly [string, string];
  sloped: readonly [string, string];
}
export const RIDGE_ACROSS: Walls = { long: ['front', 'back'], sloped: ['left', 'right'] };

export function cutStep({ design, parts }: Layout, more: string[] = []): Draft {
  const gable = design.roofShape === 'gable';
  const { notches } = flatRafter(parts);
  const [first, second] = notches;
  const same = second && first!.level === second.level && first!.plumb === second.plumb;
  const cuts = (n: (typeof notches)[number]) =>
    `${inches(n.level)} level from the first mark and ${inches(n.plumb)} plumb from the second`;
  const where = (n: (typeof notches)[number]) => `${inches(n.from)} and ${inches(n.to)}`;
  const notching = !second
    ? `For the notch, measure along the lower edge from the ridge end and mark ${where(first!)}. Cut ${cuts(first!)}.`
    : `There are two notches. Measure along the lower edge from the high end and mark ${where(first!)}, then ${where(second)}. ${
        same
          ? `At each, cut ${cuts(first!)}.`
          : `At the first, cut ${cuts(first!)}. At the second, cut ${cuts(second)}.`
      }`;
  const braces = parts.some((p) => p.name === 'Leg brace')
    ? 'leg braces and nest braces'
    : 'nest braces';
  return {
    id: 'cut',
    title: 'Cut and label the pieces',
    needs: ['Saw', 'speed square', 'marker', 'brush'],
    how: [
      'Cut the framing first and write each label on its piece. Cut trim last, and check it against the coop before you do.',
      `Make one rafter and use it as the pattern for the rest. Cut ${
        gable ? '14° at the ridge end and square at the low end' : 'both ends square'
      }. ${notching}`,
      ...(parts.some((p) => p.name === 'Fly rafter')
        ? ['The fly rafters are the same, without the notches.']
        : []),
      `Cut the sloping top plates, and the tops of the studs under them, at 14°. Cut both ends of the ${braces} at 45°.`,
      ...more,
      'Stain or paint the trim boards on every side while they lie flat.',
    ],
    check: gable
      ? 'Two rafters held against a scrap of ridge board meet it with no gap.'
      : 'Stack two rafters. Their ends and notches line up.',
  };
}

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

export function roofSteps({ design, parts }: Layout, { long, sloped }: Walls): Draft[] {
  const gable = design.roofShape === 'gable';
  const axis = long[0] === 'front' ? 0 : 1;
  const low = `${long[0]} and ${long[1]}`;
  const rafters = named(parts, 'Rafter').filter((p) => bounds(p.shape).min[1 - axis]! < 20);
  const at = `${list(
    [...new Set(rafters.map((p) => bounds(p.shape).min[axis]!))].sort((x, y) => x - y).map(num),
  )} in`;
  const ridge = named(parts, 'Ridge board');
  const past = ridge.length ? -reach(ridge, axis)[0] : 0;
  const from = axis === 0 ? 'left' : 'front';
  const frame: Draft = {
    id: 'roof-frame',
    title: 'Frame the roof',
    // A slanted roof has no ridge to hold its fly rafters, so they wait for the fascia.
    adds: (p) => p.assembly === 'roof-frame' && (gable || p.name !== 'Fly rafter'),
    needs: ['A helper', 'ladder', 'level', '3 in screws', 'rafter ties', 'hardware cloth'],
    how: gable
      ? [
          `Set the ridge board on the ridge posts in the ${sloped[0]} and ${sloped[1]} walls, with ${inches(past)} hanging past the framing at each end. Screw it to the posts.`,
          `Put up the rafters in pairs, one on each side. They start ${at} from the ${from}. Each notch sits on the wall with its heel outside the framing.`,
          'Fasten every rafter to the wall with a metal rafter tie, and to the ridge with two 3 in screws.',
          `Screw a ceiling tie beside each pair between the ${sloped[0]} and ${sloped[1]} walls, resting on the ${low} walls. They stop the roof from pushing the walls apart.`,
          'Screw the fly rafters to the ends of the ridge. They hang free until the next step.',
          `Close each gap between the rafters, above the ${low} walls, with hardware cloth. This is where the coop breathes, so leave it open to the air.`,
        ]
      : [
          `Put up the rafters, high end at the front. They start ${at} from the left.`,
          'Each rafter has a notch for the front wall and one for the back. Seat both before you screw it down.',
          'Fasten every rafter to both walls with a metal rafter tie.',
          'Close each gap between the rafters, above the front and back walls, with hardware cloth. This is where the coop breathes, so leave it open to the air.',
        ],
    check: gable
      ? 'The ridge is straight, and the walls under it have not spread in the middle.'
      : 'A straight board laid across the rafters touches every one.',
  };
  const two = named(parts, 'Rake board').length > (gable ? 4 : 2);
  const rake = `Screw the rake boards to the outside of the fly rafters${two ? ', two to a side, end to end' : ''}.`;
  const boards: Draft = {
    id: 'roof-boards',
    title: 'Close in the roof',
    adds: (p) =>
      (p.assembly === 'roof' && ROOF_BOARDS.has(p.name)) || (!gable && p.name === 'Fly rafter'),
    needs: ['A helper', 'ladder', 'drill', '1-5/8 in screws', ...(gable ? [] : ['3 in screws'])],
    how: [
      ...(gable
        ? ['Screw the fascia boards to the low ends of the rafters, fly rafters included.']
        : [
            'Screw the fascia boards to both ends of the rafters, sticking out past the outer ones.',
            'Hold each fly rafter between the two fascia boards, at their ends, and screw through the boards into it.',
          ]),
      rake,
      'Lay the plywood with its long side across the rafters. It covers the top edges of the fascia and rake boards. Each end joint lands on a rafter.',
      'Screw it down every 6 in around the edges and every 12 in along the rafters.',
    ],
    check:
      'Sight along each low edge. It should be straight, with the plywood flush with the face of the boards.',
  };
  return [frame, boards, roofingStep(design.roof, parts)];
}

export function roofingStep(
  roof: 'metal' | 'shingle',
  parts: readonly Part[],
  open = false,
): Draft {
  const panels = parts.filter((p) => p.name.startsWith('Roof panel'));
  const top = parts.some((p) => p.name.startsWith('Ridge')) ? 'ridge' : 'high edge';
  const per = panels[0]?.name.includes('quarter') ? 4 : panels[0]?.name.includes('half') ? 2 : 1;
  return {
    id: 'roofing',
    title: 'Put on the roofing',
    adds: (p) => p.assembly === 'roof' && !ROOF_BOARDS.has(p.name),
    needs: [
      'A helper',
      'ladder',
      'gloves',
      ...(roof === 'metal'
        ? ['tin snips', 'gasketed screws', 'foam strips', 'butyl tape']
        : ['hammer', 'utility knife', 'roofing nails']),
      ...(open ? [] : ['underlayment']),
    ],
    how: [
      `Follow "Keeping rain out" above, from the first layer to the ${top}. The order is what keeps water out.`,
      'Work from a ladder, not from the roof.',
      ...(roof === 'shingle'
        ? []
        : per === 1
          ? ['Panels go on whole.']
          : [`Cut each 10 ft panel into ${per === 2 ? 'two' : 'four'}.`]),
    ],
    check: open
      ? 'Run a hose on the high end for five minutes. No water comes through between the panels.'
      : `Run a hose on the ${top} for five minutes. The plywood stays dry underneath.`,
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
      ...(shutters ? [pairs(shutters), plural(shutters, 'latch', 'latches')] : []),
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
          : [
              'Screw hardware cloth over each window opening. Put up the trim, then hang the shutters.',
            ]),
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

export function nestStep({ parts }: Layout): Draft[] {
  const lids = named(parts, 'Nest lid');
  const banks = lids.length;
  if (!banks) return [];
  const walls = [...new Set(lids.map((p) => p.assembly.replace('nests-', '')))];
  const from: Vec3 = walls.includes('left')
    ? [-1, walls.includes('back') ? 1 : -0.6, 0.55]
    : [0.5, 1, 0.55];
  const one = banks === 1;
  const split = named(parts, 'Nest lip').length > banks;
  return [
    {
      id: 'nests',
      title: one ? 'Build the nest box' : 'Build the nest boxes',
      adds: (p) => p.assembly.startsWith('nests-'),
      from,
      needs: [
        'Drill',
        'level',
        '3 in screws',
        '1-5/8 in screws',
        pairs(banks),
        plural(2 * banks, 'latch', 'latches'),
      ],
      how: [
        `Screw ${one ? 'the' : 'each'} shelf frame together: two rails with an arm between them at each end. Screw it to the wall with its top 1/2 in below the opening, and fit a brace under each end.`,
        'Screw the floor to the frame. Add the back board and the three side boards, fastened to the floor and the wall.',
        `Screw the ${split ? 'lips across the inside of the openings' : 'lip across the inside of the opening'} to hold the bedding.`,
        `Paint ${one ? 'the' : 'each'} lid on both sides and every edge. Screw the hinge board to the wall above, into the block behind the siding, and hinge the lid to it.`,
        'Lay the rubber strip over the hinge joint. Fasten it to the hinge board only, so the lid can lift.',
        `Add two latches to ${one ? 'the' : 'each'} lid.`,
      ],
      check: `${one ? 'The' : 'Each'} lid opens without touching the roof edge, and both latches pull it down tight.`,
    },
  ];
}

export function accessDoorStep({ parts }: Layout): Draft {
  const leaves = named(parts, 'Access door');
  const two = leaves.length > 1;
  const strips = parts.filter((p) => p.assembly === 'doors' && p.name === 'Door trim').length;
  const batten = named(parts, 'Access door batten')[0]!;
  const inset = reach([batten], 2)[0] - reach(leaves, 2)[0];
  const side = leaves[0]!.shape;
  const flat = bounds(side).max[0]! - bounds(side).min[0]! < 1;
  return {
    id: 'door',
    title: two ? 'Hang the access doors' : 'Hang the access door',
    adds: (p) => p.assembly === 'doors' && p.name !== 'Access door',
    places: (p) => p.name === 'Access door',
    from: flat ? [1, -0.35, 0.4] : [0.35, -1, 0.25],
    needs: [
      'Drill',
      'clamps',
      '1-5/8 in screws',
      pairs(leaves.length),
      plural(2 * leaves.length, 'latch', 'latches'),
    ],
    how: [
      `Screw two battens across the inside of ${two ? 'each door' : 'the door'}, ${inches(inset)} from its top and bottom edges.`,
      ...(strips > 1 ? ['Screw a 1x4 up the outer edge of each door.'] : []),
      ...(strips
        ? [
            'Screw the middle 1x4 to one door, half over its edge, so it covers the joint and the other door closes behind it.',
          ]
        : []),
      two
        ? 'Set each door in place with an even gap. Hinge it on its outer edge to the framing beside it.'
        : 'Set the door in place with an even gap. Hinge its right edge to the middle stud.',
      `Add two latches to ${two ? 'each' : 'the'} door.`,
    ],
    check: two
      ? 'Both doors swing freely, and close flush with the wall.'
      : 'The door swings freely and closes flush with the wall.',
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
        'a pair of hinges',
        '2 latches',
      ],
      how: [
        'Roll the hardware cloth across the top of the run, one strip to each panel length.',
        'Screw the top joists across the run on top of it, one at each end and one over each joint.',
        'Screw the gate together flat: two stiles, three rails and the brace, which runs from the bottom hinge up to the latch side. Check that it is square, cover it with hardware cloth and hang it.',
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
    check: 'Every latch takes two steps to open. Raccoons can manage one.',
  };
}

/** The raised coops, 4 ft deep. Bantam is Cottage's half-width sibling with a run built in. */
export function raisedSteps(layout: Layout): Draft[] {
  const { design, parts } = layout;
  const builtIn = design.model === 'bantam';
  const count = design.windows.count;
  const [width, depth] = (() => {
    const deck = named(parts, 'Deck plywood');
    return [reach(deck, 0)[1], reach(deck, 1)[1]];
  })();
  const has = (wall: string, name: string) => inWall(parts, wall, name);
  const gable = design.roofShape === 'gable';
  const lap = (wall: string) => {
    const of = (test: (p: Part) => boolean) =>
      reach(
        parts.filter((p) => p.assembly === `wall-${wall}` && test(p)),
        2,
      )[0];
    return of((p) => p.name.endsWith('plate')) - of((p) => p.layer === 'siding');
  };
  const legs = named(parts, 'Leg').length;

  const sideSheet = named(parts, 'Side siding')[0]!.shape.profile;
  const bottom = Math.min(...sideSheet.map(([, z]) => z));
  const tall = (y: number) =>
    Math.max(...sideSheet.filter(([at]) => at === y).map(([, z]) => z)) - bottom;
  const cut = cutStep(layout, [
    gable
      ? `Cut the side siding to a point over the ridge post: ${inches(tall(0))} tall at both edges. Cut the top corners of the ceiling ties to the slope.`
      : `Cut both side siding pieces from one sheet with a single diagonal cut, ${inches(tall(0))} tall at one edge and ${inches(tall(depth))} at the other.`,
  ]);

  const base: Draft = {
    id: 'base',
    title: 'Build the base',
    adds: (p) =>
      (p.assembly === 'base' && p.layer !== 'mesh') ||
      (p.assembly === 'deck' && p.layer === 'frame'),
    from: [0.75, -1, 0.35],
    needs: ['Drill', '4 ft level', 'shovel', '3 in screws', '4 ground anchors'],
    how: [
      DIG,
      `Lay the floor frame upside down on flat ground. The joists start ${marks(parts, 0, 'Deck joist', 'deck')} from the left. Put two 3 in screws through the rim into each end.`,
      `Stand a leg in each corner${legs > 4 ? ' and one in the middle of each long side' : ''}, tight inside the frame. Use four screws each.`,
      'Screw the braces between the corner legs and the frame, two on each side of the coop.',
      'Screw the base rails and ties around the feet of the legs.',
      'Set the pavers flush with the ground and level with each other. Dig out the high ones; never shim under a leg.',
      'Turn the base over onto the pavers, one under each leg. Put in a ground anchor beside each corner leg, and strap it to the frame.',
    ],
    check: `The top is level both ways, and both diagonals measure ${inches(Math.hypot(width, depth))}, within 1/8 in of each other.`,
  };

  const sides: Draft = {
    id: 'side-walls',
    title: 'Build the side walls',
    adds: isIn('wall-left', 'wall-right'),
    apart: true,
    from: [0.9, -1, 0.7],
    needs: ['Drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws'],
    how: [
      `Lay each wall out flat. The studs start ${studs(parts, 'left')} from the front of the coop, so the wall itself starts at 3-1/2 in.${gable ? ' The ridge post is in the middle, with a sloping top plate to each side.' : ''}`,
      has('left', 'Nest side stud')
        ? 'On the left, frame the two nest openings either side of the middle stud: a side stud past each, a sill block under each and a long block over it.'
        : '',
      has('left', 'Nest hinge block') ? HINGE_BLOCKS : '',
      'On the right, fit the two chicken door blocks between the middle and back studs.',
      'Put two 3 in screws into every joint. Square the frame, then lay the siding on it, grooves up and down.',
      `It is flush at the top, sticks out 3-1/2 in past the frame at both ends, and hangs ${inches(lap('left'))} below the bottom plate. Screw it every 6 in around the edges and every 12 in along the studs.`,
      'Turn each wall over and cut its openings out of the siding, following the framing.',
    ].filter(Boolean),
    check: 'Both diagonals of each frame match within 1/8 in before the siding goes on.',
  };

  const leaves = named(parts, 'Access door');
  const two = leaves.length > 1;
  const foot = reach(
    parts.filter((p) => p.assembly === 'wall-front' && p.layer === 'siding'),
    2,
  )[0];
  const [from, to] = reach(leaves, 0);
  const [under, over] = reach(leaves, 2);
  const nestBack = has('back', 'Nest block');
  const ends: Draft = {
    id: 'end-walls',
    title: 'Build the front and back walls',
    adds: (p) => isIn('wall-front', 'wall-back')(p) || p.name === 'Access door',
    apart: true,
    needs: ['Drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws'],
    how: [
      `Studs start, from the left: front ${studs(parts, 'front')}; back ${studs(parts, 'back')}. ${
        two
          ? 'On the front, the doubled header sits on a jack beside each inner stud, with the curb between the jacks.'
          : 'On the front, two blocks in the left bay frame the access door.'
      }`,
      nestBack
        ? has('back', 'Nest side stud')
          ? 'On the back, frame two nest openings either side of the middle stud: a side stud past each, a sill block under each and a long block over it.'
          : 'On the back, two blocks in the left bay frame the nest opening.'
        : '',
      has('back', 'Nest hinge block') ? HINGE_BLOCKS : '',
      count
        ? 'Measure your windows now. Set the window blocks and sides to the opening their maker asks for.'
        : '',
      `Before the front siding goes on, cut out ${two ? 'the doors' : 'the door'}: from ${num(from)} to ${inches(to)} from the left, and ${num(under - foot)} to ${inches(over - foot)} above the bottom edge.${two ? ' The joint between the two sheets splits it into two doors.' : ' That piece is the door.'}`,
      `Lay the siding on, flush with the frame at both sides. It hangs ${inches(lap('front'))} below the bottom plate${
        lap('front') === lap('back') ? '' : ` on the front and ${inches(lap('back'))} on the back`
      }.`,
      count || nestBack
        ? 'Turn each wall over and cut its other openings out, following the framing.'
        : '',
    ].filter(Boolean),
    check: 'Both diagonals of each frame match within 1/8 in before the siding goes on.',
  };

  const stand = standStep(layout, RIDGE_ACROSS);
  const roof = roofSteps(layout, RIDGE_ACROSS);
  const trim = trimStep(layout, RIDGE_ACROSS);
  const before = [cut, base, floorStep(layout), ...underSteps(layout), sides, ends, stand];
  const fit = [...nestStep(layout), accessDoorStep(layout), insideStep(layout)];
  if (!builtIn) {
    const run = addOnRunSteps(layout);
    return [
      ...before,
      ...roof,
      trim,
      ...fit,
      ...run,
      lastStep(design.run.kind === 'none' ? FRONT : BACK),
    ];
  }

  const pavers = parts.filter((p) => p.assembly === 'run' && p.name === 'Paver').length;
  const runFrame: Draft = {
    id: 'run',
    title: 'Build the run',
    adds: isIn('run', 'run-front', 'run-back', 'run-right'),
    needs: [
      'A helper',
      'drill',
      'level',
      'string line',
      'tin snips',
      'gloves',
      '3 in screws',
      'mesh screws and washers',
    ],
    how: [
      `Set the ${pavers} run pavers level with the ones under the coop, along a string line.`,
      'Screw the front and back panels together flat, each with a mid rail. The front one takes the gate: add its post and set the mid rail over the opening.',
      'Build the end panel the same way, with its top rail sloping between the uprights.',
      'Cover the outside of each with hardware cloth, with a screw and washer every 4 in. Leave the gate opening clear.',
      "Stand the front and back panels against the coop's corner boards, fit the end panel between them and screw them together.",
      'Screw the loose ends of the under-floor mesh to the run.',
    ],
    check:
      'The tops of the front and back panels are level with the tops of the coop walls behind them.',
  };
  const close: Draft = {
    id: 'gate',
    title: 'Hang the gate and lay the apron',
    adds: isIn('gate', 'apron'),
    from: FRONT,
    needs: [
      'Tin snips',
      'gloves',
      'drill',
      '1-5/8 in screws',
      'mesh screws and washers',
      'a pair of hinges',
      '2 latches',
    ],
    how: [
      'Screw the gate together flat: two stiles, three rails and the brace, which runs from the bottom hinge up to the latch side. Check that it is square and cover it with hardware cloth.',
      'Hang it on the post and add both latches.',
      'Lay a 24 in strip flat on the ground all around the coop and run. Screw or stake its inner edge, and cover it with soil or stones. It stops anything that digs.',
    ],
    check: 'The gate closes with no gap wider than 1/2 in.',
  };
  return [...before, trim, runFrame, ...roof, ...fit, close, lastStep(FRONT)];
}

export const cottage: Steps = raisedSteps;
