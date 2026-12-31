import { formatInches, type Layout, type Part } from '../../../engine';
import { bounds } from '../../../engine/geometry';
import {
  addOnRunSteps,
  cutStep,
  floorStep,
  insideStep,
  lastStep,
  nestStep,
  RIDGE_ACROSS,
  roofSteps,
  standStep,
  trimStep,
  underSteps,
  type Walls,
} from './cottage';
import {
  BACK,
  FRONT,
  isIn,
  list,
  marks,
  type Draft,
  type Steps,
  DIG,
  HINGE_BLOCKS,
  seamLine,
} from './shared';

const inches = formatInches;
const num = (n: number) => formatInches(n).replace(' in', '');
/** With a gable the coop is turned, so the peaked walls face front and back. */
const RIDGE_FRONT_TO_BACK: Walls = { long: ['left', 'right'], sloped: ['front', 'back'] };

export const homestead: Steps = (layout: Layout) => {
  const { design, parts } = layout;
  const gable = design.roofShape === 'gable';
  const walls = gable ? RIDGE_FRONT_TO_BACK : RIDGE_ACROSS;
  const all = (name: string) => parts.filter((p) => p.name === name);
  const edges = (items: readonly Part[], axis: 0 | 1 | 2) => {
    const boxes = items.map((p) => bounds(p.shape));
    return [
      Math.min(...boxes.map((b) => b.min[axis]!)),
      Math.max(...boxes.map((b) => b.max[axis]!)),
    ] as const;
  };
  const starts = (wall: string, test: RegExp) => {
    const axis = wall === 'front' || wall === 'back' ? 0 : 1;
    const at = parts
      .filter((p) => p.assembly === `wall-${wall}` && test.test(p.name))
      .map((p) => bounds(p.shape).min[axis]!);
    return `${list([...new Set(at)].sort((a, b) => a - b).map(num))} in`;
  };
  const studs = (wall: string) => starts(wall, /^(\w+ (stud|ridge post)( \d)?|Door cripple)$/);
  const lap = (wall: string) => {
    const mine = parts.filter((p) => p.assembly === `wall-${wall}`);
    return (
      edges(
        mine.filter((p) => p.name.endsWith('plate')),
        2,
      )[0] -
      edges(
        mine.filter((p) => p.layer === 'siding'),
        2,
      )[0]
    );
  };

  const leaf = all('Walk-in door');
  const foot = edges(
    parts.filter((p) => p.assembly === 'wall-front' && p.layer === 'siding'),
    2,
  )[0];
  const [from, to] = edges(leaf, 0);
  const [under, over] = edges(leaf, 2);
  // Hinges go where the brace starts at the bottom; a turned door wall mirrors it.
  const { profile } = all('Door brace')[0]!.shape;
  const low = Math.min(...profile.map(([, z]) => z));
  const high = Math.max(...profile.map(([, z]) => z));
  const mean = (z: number) =>
    profile.filter(([, at]) => at === z).reduce((sum, [x]) => sum + x, 0) / 2;
  const [hinge, latch] = mean(low) < mean(high) ? ['left', 'right'] : ['right', 'left'];
  const doorLines = [
    `Frame the door with jacks ${starts('front', /^Door jack/)} from the left. Lay the two 2x6 headers across the jacks, flush with the inside and outside of the studs, and add the short stud above.`,
    `Before the siding goes on, cut the door out of the sheet in one careful piece: from ${num(from)} to ${inches(to)} from the left, and ${num(under - foot)} to ${inches(over - foot)} above the bottom edge.`,
  ];

  /** Lines for the two walls of one kind: what is framed in each, then the siding. */
  const build = (pair: readonly [string, string]) => {
    const has = (wall: string, test: RegExp) =>
      parts.some((p) => p.assembly === `wall-${wall}` && test.test(p.name));
    const where = (test: RegExp) => pair.filter((w) => has(w, test));
    const windows = where(/^Window/);
    const nests = where(/^Nest/);
    const pop = where(/^Pop/);
    const open = [...windows, ...nests, ...pop].length > 0;
    return [
      `Studs start, from the ${pair[0] === 'front' ? 'left' : 'front of the coop'}: ${pair[0]} ${studs(pair[0])}; ${pair[1]} ${studs(pair[1])}.`,
      ...(pair.includes('front') ? doorLines : []),
      ...(windows.length
        ? [
            `Measure your windows now. Set the window blocks and sides in the ${list(windows)} ${windows.length > 1 ? 'walls' : 'wall'} to the opening their maker asks for.`,
          ]
        : []),
      ...(nests.length || pop.length
        ? [
            [
              nests.length ? `Add the nest blocks to the ${list(nests)} wall.` : '',
              pop.length ? `Add the chicken door blocks to the ${list(pop)} wall.` : '',
            ]
              .filter(Boolean)
              .join(' '),
          ]
        : []),
      ...(nests.length ? [HINGE_BLOCKS] : []),
      open
        ? 'Screw the siding on, then turn each wall over and cut those openings out, following the framing.'
        : 'Screw the siding on every 6 in around the edges and every 12 in along the studs.',
    ];
  };

  const sidingFit = (pair: readonly [string, string], sloped: boolean) =>
    `The siding is flush at the top, ${sloped ? 'sticks out 3-1/2 in past the frame at both ends' : 'flush at both ends'} and hangs ${inches(lap(pair[0]))} below the bottom plate${lap(pair[0]) === lap(pair[1]) ? '' : ` on the ${pair[0]}, ${inches(lap(pair[1]))} on the ${pair[1]}`}.`;

  const wall = (pair: readonly [string, string], sloped: boolean): Draft => ({
    id: sloped ? 'side-walls' : 'end-walls',
    title: `Build the ${pair[0]} and ${pair[1]} walls`,
    adds: (p) =>
      isIn(`wall-${pair[0]}`, `wall-${pair[1]}`)(p) ||
      (pair.includes('front') && p.name === 'Walk-in door'),
    apart: true,
    from: sloped && !gable ? [0.9, -1, 0.7] : FRONT,
    needs: ['A helper', 'drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws'],
    how: [...build(pair), sidingFit(pair, sloped)],
    check: 'Both diagonals of each frame match within 1/8 in before the siding goes on.',
  });

  const deck = all('Deck plywood');
  const size = [edges(deck, 0)[1], edges(deck, 1)[1]] as const;
  const skids = all('Skid').length;
  const pavers = parts.filter((p) => p.assembly === 'base' && p.name === 'Paver').length;
  const base: Draft = {
    id: 'base',
    title: 'Build the base',
    adds: (p) =>
      (p.assembly === 'base' && p.layer !== 'mesh') ||
      (p.assembly === 'deck' && p.layer === 'frame'),
    from: [0.75, -1, 0.6],
    needs: ['A helper', 'drill', '4 ft level', 'shovel', '3 in screws', '4 ground anchors'],
    how: [
      DIG,
      `Set the ${pavers} pavers flush with the ground and level with each other, in three rows.`,
      `Lay the ${skids} skids on them, running ${gable ? 'front to back' : 'side to side'}.`,
      `Screw the floor frame together. The joists start ${marks(parts, gable ? 1 : 0, 'Deck joist', 'deck')} from the ${gable ? 'front' : 'left'}, with two 3 in screws through the rim into each end.`,
      ...seamLine(parts),
      'Set the frame on the skids, joists running across them. Square it, then screw it to every skid with angled 3 in screws.',
      'Put in a ground anchor beside each corner, and strap it to its skid.',
    ],
    check: `The top is level both ways, and both diagonals measure ${inches(Math.hypot(...size))}, within 1/8 in of each other.`,
  };

  const door: Draft = {
    id: 'door',
    title: 'Hang the walk-in door',
    adds: (p) => p.assembly === 'doors' && p.name !== 'Walk-in door',
    places: (p) => p.name === 'Walk-in door',
    from: [0.35, -1, 0.25],
    needs: [
      'A helper',
      'drill',
      'clamps',
      '3 in screws',
      '1-5/8 in screws',
      '2 pairs of hinges',
      '2 latches',
    ],
    how: [
      'Lay the door piece face down. Screw two stiles and three rails to its back, 1 in from the side edges, so the frame fits inside the doorway.',
      `Fit the brace in the lower half. Seen from the front, it runs from the bottom ${hinge} corner up to the middle rail on the ${latch}, so it holds the door square.`,
      'Screw a 1x4 up each side edge on the face.',
      `Set the door in with an even gap. Hang it on two pairs of hinges on the ${hinge}, screwed into the jack.`,
      'Add both latches.',
    ],
    check:
      'The door swings freely and stays where you leave it. If it swings by itself, check that the front wall is plumb.',
  };

  const tall = (name: string) => {
    const [sheet] = all(name);
    const [bottom, top] = edges([sheet!], 2);
    return `${inches(top - bottom)} at the high edge, ${/tapers to (\S+)/.exec(sheet!.note!)![1]} in at the low`;
  };
  const cut = cutStep(
    layout,
    gable
      ? [
          `The end walls take two sheets each, ${tall('End siding')}. Cut the top corners of the ceiling ties to the slope.`,
        ]
      : [
          `Each side takes two sheets with sloping tops: the front one ${tall('Side front siding')}, the back one ${tall('Side back siding')}.`,
        ],
  );
  const longWalls = wall(walls.long, false);
  const slopedWalls = wall(walls.sloped, true);
  return [
    cut,
    base,
    floorStep(layout),
    ...underSteps(layout),
    longWalls,
    slopedWalls,
    standStep(layout, walls),
    ...roofSteps(layout, walls),
    trimStep(layout, walls),
    ...nestStep(layout),
    door,
    insideStep(layout),
    ...addOnRunSteps(layout),
    lastStep(design.run.kind === 'none' ? FRONT : BACK),
  ];
};
