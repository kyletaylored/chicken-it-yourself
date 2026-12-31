import { formatInches, type Layout, type ModelId, type Part } from '../../engine';
import { bounds, type Vec3 } from '../../engine/geometry';
import { plural } from '../text';

/** One stage of the build. Every part of the coop is added by exactly one of them. */
export interface Step {
  id: string;
  title: string;
  /** Parts built or fitted in this step. */
  adds: Part[];
  /** Parts built earlier that are lifted into place now. */
  places: Part[];
  /** What already stands there, less anything left out of the picture to see past it. */
  around: Part[];
  /** Direction to look from, in engine axes. */
  from: Vec3;
  /** Pieces built on the ground are drawn apart. */
  spread: boolean;
  /** Tools and hardware. */
  needs: string[];
  how: string[];
  check: string;
}

interface Draft extends Pick<Step, 'id' | 'title' | 'needs' | 'how' | 'check'> {
  adds?: (part: Part) => boolean;
  places?: (part: Part) => boolean;
  from?: Vec3;
  /** Built on the ground, and drawn without the rest. */
  apart?: boolean;
  hides?: (part: Part) => boolean;
}

const FRONT: Vec3 = [0.75, -1, 0.5];
const BACK: Vec3 = [0.75, 1, 0.5];

const isIn =
  (...assemblies: string[]) =>
  (part: Part) =>
    assemblies.includes(part.assembly);
const SIDE_WALLS = isIn('wall-left', 'wall-right');
const END_WALLS = isIn('wall-front', 'wall-back');
/** Roof boards that go on before the roofing. */
const ROOF_BOARDS = new Set(['Fascia', 'Rake board', 'Roof sheathing']);

const list = (items: readonly string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

const DRAFTS: Partial<Record<ModelId, (layout: Layout) => Draft[]>> = { farmhouse };

/** The build in order, for the coops whose steps are written. */
export function buildSteps(layout: Layout): Step[] | undefined {
  const drafts = DRAFTS[layout.design.model]?.(layout);
  if (!drafts) return undefined;
  const standing: Part[] = [];
  return drafts.map((draft) => {
    const { adds = () => false, places = () => false, from = FRONT, apart = false } = draft;
    const { hides = () => false, id, title, needs, how, check } = draft;
    const [added, placed] = [layout.parts.filter(adds), layout.parts.filter(places)];
    const around = apart ? [] : standing.filter((part) => !hides(part));
    if (!apart) standing.push(...added, ...placed);
    return {
      id,
      title,
      needs,
      how,
      check,
      from,
      spread: apart,
      adds: added,
      places: placed,
      around,
    };
  });
}

/** Where matching boards start, measured along an axis from the front or left of the framing. */
function marks(parts: readonly Part[], axis: 0 | 1, name: string, assembly: string): string {
  const starts = parts
    .filter((p) => p.name === name && p.assembly === assembly)
    .map((p) => bounds(p.shape).min[axis]!);
  return `${list([...new Set(starts)].sort((a, b) => a - b).map((n) => formatInches(n).replace(' in', '')))} in`;
}

/** The notch that seats a rafter on its wall: how far down the lower edge, and how deep. */
export function rafterNotch(parts: readonly Part[]) {
  const [ridge, inner, outer, heel] = parts.find((p) => p.name === 'Rafter')!.shape.profile;
  const apart = (a = ridge!, b = ridge!) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  return {
    from: apart(ridge, inner),
    to: apart(ridge, heel),
    level: apart(inner, outer),
    plumb: apart(outer, heel),
  };
}

function farmhouse({ design, parts, facts }: Layout): Draft[] {
  const { windows, roof, floor } = design;
  const run = design.run.kind !== 'none';
  const notch = rafterNotch(parts);
  const inches = formatInches;
  const size = (name: string, axis: 0 | 1 | 2) => {
    const { min, max } = bounds(parts.find((p) => p.name === name)!.shape);
    return max[axis]! - min[axis]!;
  };
  const [width, depth] = [size('Deck plywood', 0), size('Deck plywood', 1)];
  const lap =
    bounds(parts.find((p) => p.name === 'Side plate')!.shape).min[2]! -
    bounds(parts.find((p) => p.name === 'Side siding')!.shape).min[2]!;
  const ridges = parts.filter((p) => p.name === 'Ridge board');
  const past = -Math.min(...ridges.map((p) => bounds(p.shape).min[1]!));
  /** With a run, the coop's back is finished before the run closes it in. */
  const backTrim = isIn('trim-back');
  const overhead = isIn('roof', 'roof-frame');
  const anchors = facts.anchors ?? 0;

  const cut: Draft = {
    id: 'cut',
    title: 'Cut and label the pieces',
    needs: ['Saw', 'speed square', 'marker', 'brush'],
    how: [
      'Cut the framing first and write each label on its piece. Cut trim last, and check it against the coop before you do.',
      `Make one rafter and use it as the pattern for the rest. Cut 37° at the ridge end and square at the low end. For the notch, measure along the lower edge from the ridge end and mark ${inches(notch.from)} and ${inches(notch.to)}. Cut ${inches(notch.level)} level from the first mark and ${inches(notch.plumb)} plumb from the second.`,
      'The four fly rafters are the same, without the notch.',
      'Stain or paint the trim boards on every side while they lie flat.',
    ],
    check: 'Two rafters held against a scrap of ridge board meet it with no gap.',
  };

  const base: Draft = {
    id: 'base',
    title: 'Build the base',
    adds: (p) =>
      (p.assembly === 'base' && p.layer !== 'mesh') ||
      (p.assembly === 'deck' && p.layer === 'frame'),
    from: [0.75, -1, 0.35],
    needs: ['Drill', '4 ft level', 'shovel', '3 in screws', plural(anchors, 'ground anchor')],
    how: [
      'Call 811 a few days before you dig or put in anchors. They mark buried lines for free.',
      `Lay the frame upside down on flat ground. The joists start ${marks(parts, 1, 'Deck joist', 'deck')} from the front. Put two 3 in screws through the rim into each end.`,
      'Stand a leg in each corner and one in the middle of each long side, tight against the frame. Use four screws each.',
      'Screw the braces between the corner legs and the frame, two on each side of the coop.',
      ...(run
        ? ['Screw the base rails and ties around the feet of the legs. They hold the mesh later.']
        : []),
      'Set the pavers flush with the ground and level with each other. Dig out the high ones; never shim under a leg.',
      `Turn the base over onto the pavers, one under each leg. ${
        run ? 'Put in four of the six ground anchors, one' : 'Put in a ground anchor'
      } beside each corner leg, and strap it to the frame.`,
    ],
    check: `The top is level both ways, and both diagonals measure ${inches(Math.hypot(width, depth))}, within 1/8 in of each other.`,
  };

  const deck: Draft = {
    id: 'floor',
    title: 'Lay the floor',
    adds: (p) => p.assembly === 'deck' && p.layer === 'floor',
    needs: [
      'Drill',
      '1-5/8 in screws',
      ...(floor === 'vinyl' ? ['utility knife', 'notched trowel', 'vinyl adhesive'] : []),
    ],
    how: [
      'Line the plywood up with the frame. Screw it down every 6 in around the edge and every 12 in along the joists.',
      ...(floor === 'vinyl'
        ? [
            'Draw a line 3-1/2 in from every edge. The walls stand outside it.',
            'Glue the vinyl down inside the lines, then cover it with cardboard until the coop is done.',
          ]
        : ['Draw a line 3-1/2 in from every edge. The walls stand outside it.']),
    ],
    check: 'The plywood is flush with the frame on all four sides, and no screw heads stick up.',
  };

  const openings = windows.count > 0;
  const sides: Draft = {
    id: 'side-walls',
    title: 'Build the side walls',
    adds: SIDE_WALLS,
    apart: true,
    from: [0.9, -1, 0.7],
    needs: ['Drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws'],
    how: [
      `Lay each wall out flat. On the left wall the studs start ${marks(parts, 1, 'Side stud', 'wall-left')} from the front.`,
      `On the right wall they start ${marks(parts, 1, 'Side stud', 'wall-right')} from the front. The nest box opening sits in the wide gap: a jack beside each middle stud, the doubled header on the jacks, the sill between them, and the two short studs on top.`,
      'Put two 3 in screws into every joint.',
      ...(openings
        ? [
            'Measure your windows now. Set the window blocks and sides to the opening their maker asks for.',
          ]
        : []),
      `Square the frame, then lay the siding on it, grooves up and down. It is flush at the top and both ends, and hangs ${inches(lap)} below the bottom plate.`,
      'Screw it down every 6 in around the edges and every 12 in along the studs.',
      `Turn the wall over and cut the ${openings ? 'openings' : 'nest box opening'} out of the siding, following the framing.`,
    ],
    check: 'Both diagonals of each frame match within 1/8 in before the siding goes on.',
  };

  const ends: Draft = {
    id: 'end-walls',
    title: 'Build the front and back walls',
    adds: (p) => END_WALLS(p) || p.name === 'Access door',
    apart: true,
    needs: ['Drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws'],
    how: [
      `For the front, the studs start ${marks(parts, 0, 'Front stud', 'wall-front')} from the left edge of the coop, so the first one is the end of the wall. The doubled header lies across the tops of all four. The curb goes between the middle two, on the bottom plate.`,
      `For the back, looking at it from the front, they start ${marks(parts, 0, 'Back stud', 'wall-back')} from the left. The blocks go above and below the chicken door.`,
      'Stand a ridge post on the middle of each wall.',
      "Before the siding goes on, cut the barn door out of the front sheet in one careful piece, 3/4 in bigger than its opening on every side. Its edges will sit over the studs, so you can't cut it later. That piece is the door.",
      `Lay the siding on. It sticks out 3-1/2 in past the frame on both sides and hangs ${inches(lap)} below it. The notch at the peak fits around the ridge post's top.`,
      'Cut the chicken door opening out of the back.',
    ],
    check: 'The top of each ridge post is level with the bottom of the notch in the siding.',
  };

  const stand: Draft = {
    id: 'stand',
    title: 'Stand the walls',
    places: (p) => SIDE_WALLS(p) || END_WALLS(p),
    needs: ['A helper', 'level', 'clamps', '3 in screws', '1-5/8 in screws'],
    how: [
      'Stand a side wall on the floor, flush with its edge, with the siding hanging down over the frame. Brace it with a scrap board, then do the other one.',
      'Push the front and back walls in between them from outside. Their siding covers the ends of the side walls.',
      'Screw every bottom plate through the floor into the frame, every 12 in.',
      'At each corner, screw the two studs together every 12 in. Then screw the front and back siding to the side walls, and the bottom edge of all the siding to the floor frame.',
    ],
    check: `The walls are plumb, and the side walls are ${inches(width)} apart, outside to outside, at the top of both ends and the middle.`,
  };

  const runFrame: Draft = {
    id: 'run',
    title: 'Build the run',
    adds: (p) =>
      backTrim(p) ||
      isIn('run', 'run-left', 'run-right')(p) ||
      (p.assembly === 'run-back' && p.layer !== 'mesh'),
    from: BACK,
    needs: [
      'Drill',
      'level',
      'string line',
      'tin snips',
      'gloves',
      '3 in screws',
      'mesh screws and washers',
    ],
    how: [
      'Stain the back wall and put up its trim first. The run starts against those boards.',
      'Set the pavers for the run level with the ones under the coop, along a string line.',
      'Screw the side panels together flat on the ground, with the middle rail between the uprights. Cover the outside with hardware cloth, with a screw and washer every 4 in.',
      'Stand the panels on the pavers. Screw the first ones to the back corners of the coop and the rest to each other, then screw the top plate along them.',
      'Fit the end frame between the sides, with its ridge post in the middle of the header.',
      'Put in the last two ground anchors at the far corners, and strap them to the frame.',
    ],
    check: 'The top plates of the run are level with the top plates of the coop, end to end.',
  };

  const roofFrame: Draft = {
    id: 'roof-frame',
    title: 'Frame the roof',
    adds: isIn('roof-frame'),
    needs: ['A helper', 'ladder', 'level', '3 in screws', 'rafter ties', 'hardware cloth'],
    how: [
      `Set the ridge board in the notches, on the ridge posts, with ${inches(past)} hanging past the framing at each end.${
        ridges.length > 1 ? " Its two lengths meet over the post in the coop's back wall." : ''
      } Screw it to the posts.`,
      'Put up the rafters in pairs, one on each side, starting at the end walls. Each notch sits on the wall with its heel outside the siding.',
      'Fasten every rafter to the wall with a metal rafter tie, and to the ridge with two 3 in screws from each side.',
      `Screw a ceiling tie to the ${
        run ? 'pairs that have one in the picture' : 'two pairs between the end walls'
      }, resting on the walls. They stop the roof from pushing the walls apart.`,
      'Screw the fly rafters to the ends of the ridge. They hang free until the next step.',
      'Close each gap between the rafters, above the walls, with hardware cloth. This is where the coop breathes, so leave it open to the air.',
    ],
    check: `The ridge is straight, and the side walls are still ${inches(width)} apart in the middle.`,
  };

  const roofBoards: Draft = {
    id: 'roof-boards',
    title: 'Close in the roof',
    adds: (p) => p.assembly === 'roof' && ROOF_BOARDS.has(p.name),
    needs: ['A helper', 'ladder', 'drill', '1-5/8 in screws'],
    how: [
      'Screw the fascia boards to the low ends of the rafters, fly rafters included.',
      'Screw the rake boards to the outside of the fly rafters.',
      'Lay the plywood with its long side across the rafters. It covers the top edges of the fascia and rake boards.',
      'Screw it down every 6 in around the edges and every 12 in along the rafters.',
    ],
    check:
      'Sight along each low edge. It should be straight, with the plywood flush with the face of the boards.',
  };

  const roofing: Draft = {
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
      'underlayment',
    ],
    how: [
      'Follow "Keeping rain out" above, from the first layer to the ridge. The order is what keeps water out.',
      'Work from a ladder, not from the roof.',
      ...(roof === 'metal'
        ? ['Cut each 10 ft panel into three. Save what is left over for the nest box lid.']
        : ['Save enough shingles for the nest box lid.']),
    ],
    check: 'Run a hose on the ridge for five minutes. The plywood stays dry underneath.',
  };

  const trim: Draft = {
    id: 'trim',
    title: `Stain the siding, then fit the ${openings ? 'windows and trim' : 'trim'}`,
    adds: (p) => /^(windows|trim)-/.test(p.assembly) && !(run && backTrim(p)),
    needs: ['Brush or roller', 'stain', 'caulk gun', 'drill', '1-5/8 in screws'],
    how: [
      'Stain the siding, bottom edges and cut edges first. Let it dry.',
      ...(!openings
        ? []
        : windows.type === 'slider'
          ? [
              "Screw hardware cloth over each window opening from the inside. A window screen won't stop a raccoon.",
              "Run caulk behind the window's flange along the top and sides, not the bottom. Screw the window on, then put its trim around it.",
            ]
          : [
              'Screw hardware cloth over each window opening. Put up the trim, then hang the shutters.',
            ]),
      `Put up the corner boards. The ones on the front${run ? '' : ' and back'} cover the edges of the ones on the sides.`,
      'Fit the skirt boards between them, then the boards around the barn door.',
      'Caulk where trim meets siding, except along the bottom.',
    ],
    check: openings
      ? "Every window opens, and you can't push a finger past the mesh at any edge."
      : 'No bare siding edges show at the corners.',
  };

  const nests: Draft = {
    id: 'nests',
    title: 'Build the nest box',
    adds: isIn('nests-right'),
    from: [1, -0.75, 0.55],
    needs: ['Drill', 'level', '3 in screws', '1-5/8 in screws', 'a pair of hinges', 'two latches'],
    how: [
      'Screw the frame together: two rails with an arm between them at each end. Screw it to the sill, with its top 1/2 in below the opening, and a cleat under each end, into the floor frame.',
      'Screw the ends to the frame, the cleats and the wall. Then add the front, the floor and the two dividers, which reach through the wall.',
      'Screw the lip across the inside of the opening to hold the bedding.',
      `Screw the ${roof === 'metal' ? 'roof panels' : 'shingles'} to the lid. Hinge the lid to the board above it, screwed into the header.`,
      'Lay the rubber strip over the hinge joint. Fasten it to the hinge board only, so the lid can lift.',
      'Trim the front, then add the latches.',
    ],
    check: 'The lid opens without touching the roof edge, and both latches pull it down tight.',
  };

  const door: Draft = {
    id: 'door',
    title: 'Hang the barn door',
    adds: (p) => p.assembly === 'doors' && p.name !== 'Access door',
    places: (p) => p.name === 'Access door',
    from: [0.35, -1, 0.25],
    needs: ['Drill', 'clamps', '1-5/8 in screws', 'a pair of hinges', 'two latches'],
    how: [
      'Screw the battens across the inside of the piece you cut out of the front, 3 in from its top and bottom.',
      'Glue and screw the 1x4 frame to its face. The long brace runs from the bottom hinge up to the latch side, so it holds the door square. The short ones finish the X.',
      'Set the door in place with a 1/8 in gap all around. Screw the hinges through the 1x4s into the door, and through the trim into the stud.',
      'Add both latches.',
    ],
    check:
      'The door swings freely and stays where you leave it. If it swings by itself, check that the front wall is plumb.',
  };

  const inside: Draft = {
    id: 'inside',
    title: 'Fit the roost, chicken door and ramp',
    adds: isIn('roost', 'pop-door-back', 'ramp'),
    from: [-0.6, -1, 0.9],
    hides: (p) =>
      overhead(p) ||
      isIn('wall-front', 'wall-left', 'windows-left', 'trim-left', 'trim-front', 'doors')(p) ||
      p.assembly.startsWith('run'),
    needs: ['Drill', 'level', '3 in screws', '1-5/8 in screws', 'pop door track and cord'],
    how: [
      `Screw a cleat across the studs at each end, with its top ${inches(24)} above the floor. The short one goes on the front wall, on the two studs left of the door, and sticks out 5-1/2 in into the doorway. The long one goes on the back wall.`,
      'Rest the roost on them, wide face up, and screw it down from above. Round its top edges with sandpaper first.',
      "Fit the chicken door's track inside the back wall, and run its cord to where you can reach it.",
      'Screw the cleats to the ramp, then hook or hinge its top under the chicken door.',
    ],
    check: 'Push down hard on the middle of the roost. Nothing moves.',
  };

  const mesh: Draft = {
    id: 'gate',
    title: 'Close in the run',
    adds: (p) => isIn('gate', 'apron')(p) || (isIn('run-back', 'base')(p) && p.layer === 'mesh'),
    from: BACK,
    needs: [
      'Tin snips',
      'gloves',
      'drill',
      'mesh screws and washers',
      'a pair of hinges',
      'two latches',
    ],
    how: [
      'Screw the gate together flat. Its brace runs from the bottom hinge up to the latch side. Cover it with hardware cloth and hang it.',
      'Cover the end of the run with hardware cloth, up into the peak.',
      'Close the front and both sides under the coop with hardware cloth, from the ground up to the frame.',
      'Lay a 24 in strip flat on the ground around the outside. Screw its inner edge to the bottom boards, and cover it with soil or stones. It stops anything that digs.',
    ],
    check: 'The gate closes with no gap wider than 1/2 in.',
  };

  const last: Draft = {
    id: 'last',
    title: 'Check it before the hens move in',
    from: run ? BACK : FRONT,
    needs: ['Flashlight', 'tape measure', 'a hose'],
    how: [
      'Shut everything and look for light from inside. Close any gap over 1/2 in with hardware cloth.',
      'Run your hand over the inside for screw tips and wire ends.',
      'Spray the roof, windows and nest box lid with a hose, then look for drips.',
      'Tighten the straps on the ground anchors. Check them again after the first big wind.',
      'Add 2 to 3 in of bedding, but keep it out of the chicken door track.',
    ],
    check: 'Every latch takes two steps to open. Raccoons can manage one.',
  };

  return [
    cut,
    base,
    deck,
    sides,
    ends,
    stand,
    ...(run ? [runFrame] : []),
    roofFrame,
    roofBoards,
    roofing,
    trim,
    nests,
    door,
    inside,
    ...(run ? [mesh] : []),
    last,
  ];
}
