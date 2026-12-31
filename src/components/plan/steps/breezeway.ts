import { formatInches, type Part } from '../../../engine';
import { bounds } from '../../../engine/geometry';
import {
  accessDoorStep,
  cutStep,
  insideStep,
  lastStep,
  nestStep,
  RIDGE_ACROSS,
  roofingStep,
  roofSteps,
  trimStep,
} from './cottage';
import {
  FRONT,
  isIn,
  list,
  ROOF_BOARDS,
  type Draft,
  type Steps,
  DIG,
  HINGE_BLOCKS,
} from './shared';

/** Snapped first, so a size a hair under a sixteenth isn't rounded down to the one below. */
const inches = (n: number) => formatInches(Math.round(n * 16) / 16);
const num = (n: number) => inches(n).replace(' in', '');
const isPanel = (p: Part) =>
  p.assembly.startsWith('wall-') && /^((Front|Back|End) panel|Gate post)/.test(p.name);
const isCoopFrame = (p: Part) =>
  p.assembly.startsWith('wall-') && /^(Coop .* stud|Window (block|side)|Nest)/.test(p.name);
const isCoopSiding = (p: Part) =>
  /^wall-(front|back|left)$/.test(p.assembly) && p.layer === 'siding';

export const breezeway: Steps = (layout) => {
  const { design, parts } = layout;
  const open = parts.some((p) => p.name === 'Purlin');
  const find = (assembly: string, name: string) =>
    parts
      .filter((p) => p.assembly === assembly && p.name === name)
      .map((p) => bounds(p.shape))
      .sort((a, b) => a.min[0]! - b.min[0]! || a.min[1]! - b.min[1]!);
  const heights = (assembly: string, name: string) =>
    list(find(assembly, name).map((b) => num(b.min[2]!)));
  const tall = (assembly: string, name: string) =>
    Math.max(...find(assembly, name).map((b) => b.max[2]!));
  const front = tall('wall-front', 'Front panel rail');
  const back = tall('wall-back', 'Back panel rail');
  const skirt = find('wall-front', 'Front panel mesh')[0]!.max[2]!;
  const floor = find('deck', 'Deck plywood')[0]!.max[2]!;
  const joists = list(find('deck', 'Deck joist').map((b) => num(b.min[1]!)));
  const deck = find('deck', 'Deck plywood')[0]!;
  const legs = find('base', 'Leg').length;
  const pavers = find('base', 'Paver').length;

  const [endA] = find('wall-left', 'Coop end/partition A siding');
  const [endB] = find('wall-left', 'Coop end/partition B siding');
  const cut = cutStep(layout, [
    `Cut the end panel top rails and the tops of their uprights at 14°. Cut the coop end and partition siding in matching pairs: the front pieces ${inches(endA!.max[2]! - endA!.min[2]!)} tall at the high edge, the back ones ${inches(endB!.max[2]! - endB!.min[2]!)}. Rip the two partition pieces to 44-1/2 in wide.`,
  ]);

  const flat: Draft = {
    id: 'panels',
    title: 'Build the front and back panels',
    adds: (p) => isPanel(p) && isIn('wall-front', 'wall-back')(p),
    apart: true,
    needs: [
      'Drill',
      'framing square',
      'tin snips',
      'gloves',
      '3 in screws',
      'mesh screws and washers',
    ],
    how: [
      `Screw together three front panels, ${inches(front)} tall, and three back panels, ${inches(back)} tall. Each is 4 ft wide: two rails, two uprights and a mid rail.`,
      `Set the underside of the mid rails this far above the bottom, left to right: front ${heights('wall-front', 'Front panel mid rail')} in; back ${heights('wall-back', 'Back panel mid rail')} in.`,
      'The middle front panel is the gate panel. Add its gate post, with the mid rail over the opening.',
      `Cover the outside with hardware cloth, with a screw and washer every 4 in. On the left panel of the front and of the back, where the coop goes, stop at ${inches(skirt)}. Leave the gate opening clear.`,
    ],
    check: 'Both diagonals of each panel match within 1/8 in before the mesh goes on.',
  };

  const ends: Draft = {
    id: 'end-panels',
    title: 'Build the end panels',
    adds: (p) => isPanel(p) && isIn('wall-left', 'wall-right')(p),
    apart: true,
    from: [0.9, -1, 0.7],
    needs: flat.needs,
    how: [
      'Each end takes two panels, 44-1/2 in wide, taller toward the front: a bottom rail, a sloping top rail, two uprights and a mid rail.',
      `Set the underside of the mid rails ${heights('wall-left', 'End panel 1 mid rail')} in up on the left and ${heights('wall-right', 'End panel 1 mid rail')} in up on the right.`,
      `On the left, where the coop goes, cover only up to ${inches(skirt)}. Cover the right panels to the top.`,
      'On both ends, let the cloth run 3-1/2 in past the outer upright, to cover the ends of the front and back panels.',
    ],
    check: 'The two panels of each end line up along one straight slope.',
  };

  const base: Draft = {
    id: 'base',
    title: "Set the pavers and build the coop's floor frame",
    adds: (p) => p.assembly === 'base' || (p.assembly === 'deck' && p.layer === 'frame'),
    from: [0.75, -1, 0.6],
    needs: ['A helper', 'drill', '4 ft level', 'string line', 'shovel', '3 in screws'],
    how: [
      DIG,
      `Set all ${pavers} pavers flush with the ground and level with each other. Dig out the high ones; never shim under a leg.`,
      `Lay the floor frame upside down. The joists start ${joists} in from the front. Put two 3 in screws through the rim into each end.`,
      `Screw the ${legs} legs tight inside the frame, three along each long side, four screws each.`,
      'Turn it over onto its pavers in the left third.',
    ],
    check: `The top is level both ways, and both diagonals measure ${inches(Math.hypot(deck.max[0]! - deck.min[0]!, deck.max[1]! - deck.min[1]!))}, within 1/8 in of each other.`,
  };

  const vinyl = design.floor === 'vinyl';
  const floorStep: Draft = {
    id: 'floor',
    title: 'Lay the floor',
    adds: (p) => p.assembly === 'deck' && p.layer === 'floor',
    needs: [
      'Drill',
      '1-5/8 in screws',
      ...(vinyl ? ['utility knife', 'notched trowel', 'vinyl adhesive'] : []),
    ],
    how: [
      'Line the plywood up with the frame. Screw it down every 6 in around the edge and every 12 in along the joists.',
      'Draw a line 3-1/2 in from the edge that faces the run. The partition stands outside it.',
      ...(vinyl
        ? [
            'Glue the vinyl down inside the line, then cover it with cardboard until the coop is done.',
          ]
        : []),
    ],
    check: 'The plywood is flush with the frame on all four sides, and no screw heads stick up.',
  };

  const stand: Draft = {
    id: 'stand',
    title: 'Stand the panels',
    places: isPanel,
    adds: (p) => p.name === 'Tie plate',
    needs: ['Two helpers', 'level', 'clamps', 'ladder', '3 in screws', '6 ground anchors'],
    how: [
      'Stand the front panels on their pavers, outside the floor frame, and brace them. Then do the back.',
      'Fit the end panels between the front and back ones. Screw every panel to its neighbors, every 12 in.',
      `Screw the mid rails around the coop into the floor frame. Their tops are level with the floor, ${inches(floor)} above the ground.`,
      'Screw the tie plates along the tops of the front and back panels. Counting from the left, their joint sits over the second panel joint in front and the first at the back.',
      'Put in a ground anchor at each corner, and one in the middle of the front and the back. Strap them to the bottom rails.',
    ],
    check: 'Every upright is plumb, and the tie plates are straight along a string line.',
  };

  const coopFrame: Draft = {
    id: 'coop-frame',
    title: "Frame the coop's walls",
    adds: isCoopFrame,
    from: [-0.6, -1, 0.8],
    needs: ['Drill', 'level', '3 in screws'],
    how: [
      'On the front and back, stand a stud on the mid rail, 23-1/4 in from the left, up to the underside of the top rail.',
      'On the left end, add a stud to each panel, from the mid rail to the sloping top rail.',
      ...(design.windows.count
        ? [
            'Measure your windows now. Set the window blocks and sides to the opening their maker asks for.',
          ]
        : []),
      ...(parts.some((p) => p.name === 'Nest block')
        ? [
            'Fit the nest blocks between the studs of the left wall, one above and one below each opening.',
            HINGE_BLOCKS,
          ]
        : []),
    ],
    check: 'The new studs are plumb, and their outer faces are flush with the panels.',
  };

  const gate: Draft = {
    id: 'gate',
    title: 'Hang the gate',
    adds: isIn('gate'),
    needs: [
      'Tin snips',
      'gloves',
      'drill',
      '1-5/8 in screws',
      'mesh screws and washers',
      '2 pairs of hinges',
      '2 latches',
    ],
    how: [
      'Screw the gate together flat: two stiles, three rails and the brace, which runs from the bottom hinge up to the latch side.',
      'Check that both diagonals match, then cover it with hardware cloth.',
      'Set it in the opening with a 1/4 in gap on each side. Hang it on two pairs of hinges.',
      'Add both latches.',
    ],
    check: 'The gate closes with no gap wider than 1/2 in.',
  };

  const [leafL, leafR] = find('doors', 'Access door').sort((a, b) => a.min[1]! - b.min[1]!);
  const sheet = find('partition', 'Coop end/partition A siding')[0]!;
  const partition: Draft = {
    id: 'partition',
    title: 'Build the partition',
    adds: (p) => p.assembly === 'partition' || p.name === 'Access door',
    apart: true,
    from: [1, -0.6, 0.6],
    needs: ['Drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws'],
    how: [
      'Lay out a bottom plate, a sloping top plate and studs starting 3-1/2, 23-1/4, 71-1/4 and 91 in, measured from the front of the coop.',
      'Add a jack beside each middle stud, the doubled header on the jacks, the short stud above it and the curb between the jacks. Fit the two chicken door blocks in the back bay.',
      `Before the siding goes on, cut the doors out: from ${num(leafL!.min[1]! - sheet.min[1]!)} to ${inches(leafR!.max[1]! - sheet.min[1]!)} from the front edge, and ${num(leafL!.min[2]! - sheet.min[2]!)} to ${inches(leafL!.max[2]! - sheet.min[2]!)} above the bottom. The joint between the sheets splits them.`,
      `Screw the siding on. It is flush at the top and both ends, and hangs ${inches(floor - sheet.min[2]!)} below the bottom plate.`,
      'Turn it over and cut the chicken door opening, following the framing.',
    ],
    check: 'Both diagonals of the frame match within 1/8 in before the siding goes on.',
  };

  const standPartition: Draft = {
    id: 'stand-partition',
    title: 'Stand the partition',
    places: isIn('partition'),
    needs: ['A helper', 'level', '3 in screws', '1-5/8 in screws'],
    how: [
      'Stand it on the run side of the floor, siding toward the run and hanging over the frame.',
      'Screw the bottom plate through the floor into the frame, every 12 in.',
      'Screw its end studs to the panel uprights beside them, and the bottom of the siding to the frame.',
    ],
    check: 'The partition is plumb.',
  };

  const siding: Draft = {
    id: 'siding',
    title: "Put on the coop's siding",
    adds: isCoopSiding,
    from: [-0.75, -1, 0.5],
    needs: ['A helper', 'drill', 'jigsaw', '1-5/8 in screws'],
    how: [
      'Screw the front and back sheets to the outside of the panels around the coop, over the mesh edge.',
      'Put the two end sheets on the left, tall one at the front.',
      'Screw every 6 in around the edges and every 12 in along the studs.',
      'From inside, drill through at the corners of each window and nest opening, then cut them out from outside.',
    ],
    check: 'The tops of the sheets follow the framing, and nothing sticks up past it.',
  };

  const rows = find('roof-frame', 'Purlin').sort((a, b) => a.min[1]! - b.min[1]!);
  const ys = [...new Set(rows.map((b) => b.min[1]!))];
  const zs = [...new Set(rows.map((b) => b.min[2]!))].sort((a, b) => b - a);
  const spacing = ys.length > 1 ? Math.hypot(ys[1]! - ys[0]!, zs[0]! - zs[1]!) : 0;
  const [frame, ...rest] = roofSteps(layout, RIDGE_ACROSS);
  const purlins: Draft = {
    id: 'purlins',
    title: 'Screw on the purlins and edge boards',
    adds: (p) => p.name === 'Purlin' || (p.assembly === 'roof' && ROOF_BOARDS.has(p.name)),
    needs: ['A helper', 'ladder', 'drill', '3 in screws', '1-5/8 in screws'],
    how: [
      `Lay ${ys.length} rows of purlins across the rafters, ${inches(Math.round(spacing * 8) / 8)} apart down the slope, the first and last flush with the rafter ends.`,
      'Join their lengths over a rafter, with the joints staggered from row to row. Two 3 in screws go into every rafter.',
      'Screw the fascia boards over the ends of the rafters and the edge purlins.',
      'Screw the rake boards to the ends of the purlins.',
    ],
    check: 'Sight along each edge. The fascia and rake boards are straight.',
  };
  const roofing: Draft[] = open
    ? [
        { ...frame!, adds: (p) => p.assembly === 'roof-frame' && p.name !== 'Purlin' },
        purlins,
        roofingStep(design.roof, parts, true),
      ]
    : [frame!, ...rest];

  const trim = trimStep(
    layout,
    RIDGE_ACROSS,
    "Put up the corner boards on the coop's two left corners. The front and back ones cover the edges of the end ones.",
  );

  const door: Draft = {
    ...accessDoorStep(layout),
    from: [1, -0.35, 0.4],
    hides: (p) => p.assembly.startsWith('roof') || isIn('wall-right', 'wall-front', 'gate')(p),
  };
  const inside = insideStep(layout);

  const apron: Draft = {
    id: 'apron',
    title: 'Lay the apron',
    adds: isIn('apron'),
    needs: ['Tin snips', 'gloves', 'drill', 'mesh screws and washers', 'shovel'],
    how: [
      'Lay a 24 in strip of hardware cloth flat on the ground all around the outside.',
      'Screw its inner edge to the bottom rails.',
      'Cover it with soil or stones. It stops anything that digs.',
    ],
    check: 'No gap wider than 1/2 in is left between the strip and the panels.',
  };

  return [
    cut,
    flat,
    ends,
    base,
    floorStep,
    stand,
    coopFrame,
    gate,
    partition,
    standPartition,
    siding,
    ...roofing,
    trim,
    ...nestStep(layout),
    door,
    inside,
    apron,
    lastStep(FRONT),
  ];
};
