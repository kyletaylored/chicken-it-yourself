import { formatInches, type Layout } from '../../../engine';
import { bounds } from '../../../engine/geometry';
import { plural } from '../../text';
import {
  BACK,
  END_WALLS,
  FRONT,
  flatRafter,
  isIn,
  marks,
  ROOF_BOARDS,
  SIDE_WALLS,
  type Draft,
  chickenDoor,
  DOOR_BEDDING,
  DOOR_NEEDS,
  seamLine,
  DIG,
  TIGHTEN,
  BOLTS,
  CLIPPED,
  SHUTTER_NEEDS,
} from './shared';

export function modern({ design, parts, facts }: Layout): Draft[] {
  const { roof, floor } = design;
  const run = design.run.kind !== 'none';
  const popSide = run ? 'back' : 'left';
  /** With a run, the coop's back is finished before the run closes it in. */
  const backTrim = isIn('trim-back');
  const notches = flatRafter(parts).notches;
  const inches = formatInches;
  const named = (name: string) => parts.filter((p) => p.name === name).map((p) => bounds(p.shape));
  const low = (name: string, axis: 0 | 1 | 2) => Math.min(...named(name).map((b) => b.min[axis]!));
  const high = (name: string, axis: 0 | 1 | 2) => Math.max(...named(name).map((b) => b.max[axis]!));
  const [width, depth] = [high('Deck plywood', 0), high('Deck plywood', 1)];
  const lap = low('Low wall plate', 2) - low('Low side siding', 2);
  const short = high('Low wall plate', 2) - high('Low side siding', 2);
  const roostUp = high('Roost cleat', 2) - high('Deck plywood', 2);
  const backWindow = parts.some((p) => p.assembly === 'windows-back');
  const shutters = named('Shutter').length > 0;
  const overhead = isIn('roof', 'roof-frame');
  const fly = (p: { name: string }) => p.name === 'Fly rafter' || p.name === 'Overhang block';
  const anchors = facts.anchors ?? 0;
  const [upper, lower] = notches.map(
    (n) =>
      `mark ${inches(n.from)} and ${inches(n.to)}, then cut ${inches(n.level)} level from the first mark and ${inches(n.plumb)} plumb from the second`,
  );

  const cut: Draft = {
    id: 'cut',
    title: 'Cut and label the pieces',
    needs: ['Saw', 'speed square', 'marker', 'brush'],
    how: [
      'Cut the framing first and write each label on its piece. Cut trim last, and check it against the coop before you do.',
      'Make one rafter and use it as the pattern for the rest. Both ends are square. It has two notches, one for each side wall.',
      `Measure along the lower edge from the high end. For the first notch, ${upper}. For the second, ${lower}.`,
      'The two fly rafters are the same, without the notches.',
      `Cut the tops of the ${run ? 'front, back and run end studs' : 'front and back studs'} at 18°, and both ends of the ${run ? 'three' : 'two'} sloped top plates.`,
      'Stain or paint the trim boards on every side while they lie flat.',
    ],
    check:
      'The pattern rafter laid on each of the other rafters matches at both ends and both notches.',
  };

  const base: Draft = {
    id: 'base',
    title: 'Set the skids and floor frame',
    adds: (p) =>
      (p.assembly === 'base' && p.layer !== 'mesh') ||
      (p.assembly === 'deck' && p.layer === 'frame'),
    from: [0.75, -1, 0.6],
    needs: ['Drill', '4 ft level', 'shovel', '3 in screws', plural(anchors, 'ground anchor')],
    how: [
      DIG,
      'Set the pavers in three rows of three, flush with the ground and level with each other. Dig out the high ones; never shim under a skid.',
      'Lay a skid along each row, running front to back. The outer two are flush with the sides of the coop.',
      `Build the frame on the skids. The joists start ${marks(parts, 1, 'Deck joist', 'deck')} from the front. Put two 3 in screws through the rim into each joist end, then screw the frame down into the skids.`,
      ...seamLine(parts),
      `${run ? `Put in four of the ${anchors} ground anchors, one` : 'Put in a ground anchor'} beside each corner, and strap it to its skid.`,
    ],
    check: `The frame is level both ways, and both diagonals measure ${inches(Math.hypot(width, depth))}, within 1/8 in of each other.`,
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
      'Draw a line 3-1/2 in from every edge. The walls stand outside it.',
      ...(floor === 'vinyl'
        ? [
            'Glue the vinyl down inside the lines, then cover it with cardboard until the coop is done.',
          ]
        : []),
    ],
    check: 'The plywood is flush with the frame on all four sides, and no screw heads stick up.',
  };

  const sides: Draft = {
    id: 'side-walls',
    title: 'Build the side walls',
    adds: SIDE_WALLS,
    apart: true,
    from: [0.9, -1, 0.7],
    needs: ['Drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws'],
    how: [
      `Lay each wall out flat. The left wall is the low one. Its studs start ${marks(parts, 1, 'Low wall stud', 'wall-left')} from the front.`,
      'On the high right wall, stand a stud at each end and one on each side of the wide middle gap. Build the nest opening in the gap: a jack beside each of those studs, the doubled header on the jacks and the sill between them.',
      'Above it, stand the long window jacks on the nest header and put their doubled header on top. Fit the window sill, the short stud under it and the two window sides. Put two 3 in screws into every joint.',
      'Measure your windows now. Set the window blocks and sides to the opening their maker asks for.',
      `Square the frame, then lay the siding on it, grooves up and down, ${inches(lap)} below the bottom plate. On the high wall it is flush with the top. On the low wall it stops ${inches(short)} short of the top.`,
      'Screw it down every 6 in around the edges and every 12 in along the studs.',
      'Turn the wall over and cut the openings out of the siding, following the framing.',
    ],
    check: 'Both diagonals of each frame match within 1/8 in before the siding goes on.',
  };

  const ends: Draft = {
    id: 'end-walls',
    title: 'Build the front and back walls',
    adds: (p) => END_WALLS(p) || p.name === 'Walk-in door',
    apart: true,
    needs: ['Drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws'],
    how: [
      `For the front, put a stud at each end, one ${marks(parts, 0, 'End stud, at the siding joint', 'wall-front')} and the door stud ${marks(parts, 0, 'Door stud', 'wall-front')} from the left edge of the floor. The sloped top plate goes across all of them.`,
      'A jack goes on each side of the doorway, with the doubled header on the jacks and the short stud above it. The bottom plate stops at the doorway.',
      `For the back, looking from the front, the middle studs start ${marks(parts, 0, 'End stud, at the siding joint', 'wall-back')} and ${marks(parts, 0, 'End stud, middle', 'wall-back')} from the left edge of the floor, with one more at each end.${run ? ' Fit the blocks above and below the chicken door in the bay at the low end.' : ''}`,
      'Rip the narrow end sheet down the middle. Before the front siding goes on, cut the door out of the wide front sheet in one careful piece, 3/4 in bigger than the doorway on the sides and top.',
      `Lay the siding on, cut edges at the low corners. It sticks out 3-1/2 in past the frame on both sides, hangs ${inches(lap)} below it and follows the slope on top.`,
      ...(backWindow || run
        ? [
            `Turn the back wall over and cut the ${[backWindow && 'window', run && 'chicken door'].filter(Boolean).join(' and the ')} out of the siding, following the framing.`,
          ]
        : []),
    ],
    check: 'The studs sit flat against the sloped top plates, with no gaps.',
  };

  const stand: Draft = {
    id: 'stand',
    title: 'Stand the walls',
    places: (p) => SIDE_WALLS(p) || END_WALLS(p),
    needs: ['A helper', 'level', 'clamps', '3 in screws', '1-5/8 in screws'],
    how: [
      'Stand the high wall on the floor, flush with its edge, with the siding hanging down over the frame. Brace it with a scrap board, then do the low one.',
      'Push the front and back walls in between them from outside. Their siding covers the ends of the side walls.',
      'Screw every bottom plate through the floor into the frame, every 12 in.',
      'At each corner, screw the two studs together every 12 in. Then screw the front and back siding to the side walls, and the bottom edge of all the siding to the floor frame.',
    ],
    check: `The walls are plumb, and the side walls are ${inches(width)} apart, outside to outside, at both ends and the middle.`,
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
      'A helper',
      'drill',
      'level',
      'string line',
      'tin snips',
      'gloves',
      '3 in screws',
      'mesh screws and washers',
      plural(anchors - 4, 'ground anchor'),
    ],
    how: [
      'Stain the back wall and put up its corner boards first. The run starts against those boards.',
      'Set the pavers for the run level with the ones under the coop, along a string line.',
      'Screw the side panels together flat on the ground, with the middle rail between the uprights. The tall ones go on the right. Cover the outside with hardware cloth, with a screw and washer every 4 in.',
      'Stand the panels on the pavers and brace them. Screw the first ones to the back corners of the coop and the rest to each other, then screw the top plate along them.',
      'Frame the end flat: a sloped top plate like the ones on the coop, and the gate opening beside the tall corner, with a doubled header on two jacks. Stand it between the sides and screw it to them.',
      `Put in the other ${anchors - 4} ground anchors along the run, the last two at the far corners, and strap them to the frame.`,
    ],
    check:
      'The top plates of the run are level with the top plates of the coop on both sides, end to end.',
  };

  const roofFrame: Draft = {
    id: 'roof-frame',
    title: 'Set the rafters',
    adds: (p) => isIn('roof-frame')(p) && !fly(p),
    needs: ['A helper', 'ladder', 'level', '3 in screws', 'rafter ties', 'hardware cloth'],
    how: [
      `Put the rafters across from the high wall to the low one, starting ${marks(parts, 1, 'Rafter', 'roof-frame')} from the front.`,
      'Each rafter has a notch that sits flat on each side wall. The end ones also lie along the sloped top plates.',
      'Fasten every rafter to both walls with a metal rafter tie. Screw the end rafters down into the sloped plates too.',
      'Close each gap between the rafters, above the side walls, with hardware cloth. This is where the coop breathes, so leave it open to the air.',
    ],
    check: `Every notch sits flat, and the side walls are still ${inches(width)} apart in the middle.`,
  };

  const roofBoards: Draft = {
    id: 'roof-boards',
    title: 'Close in the roof',
    adds: (p) => fly(p) || (p.assembly === 'roof' && ROOF_BOARDS.has(p.name)),
    needs: ['A helper', 'ladder', 'drill', '1-5/8 in screws', '3 in screws'],
    how: [
      'Screw the fascia boards to both ends of the rafters, letting them run past the front and back.',
      'Screw the three overhang blocks to the outside of the front rafter, square to it. The front fly rafter goes on their ends, with two 3 in screws into each block.',
      'Fit both fly rafters between the fascia boards, and screw through the fascia into them.',
      'Screw the rake boards to the outside of the fly rafters.',
      'Lay the plywood with its long side across the rafters. It covers the top edges of the fascia and rake boards. Stagger the joints, each one over a rafter.',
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
      'Follow "Keeping rain out" above, from the first layer to the high edge. The order is what keeps water out.',
      'Work from a ladder, not from the roof.',
      roof === 'metal'
        ? 'The panels go on whole, running down the slope. The nest box lid needs two short pieces from a spare.'
        : 'Save enough shingles for the nest box lid.',
    ],
    check: 'Run a hose on the high edge for five minutes. The plywood stays dry underneath.',
  };

  const trim: Draft = {
    id: 'trim',
    title: 'Stain the siding, then fit the windows and trim',
    adds: (p) => /^(windows|trim)-/.test(p.assembly) && !(run && backTrim(p)),
    needs: [
      'Brush or roller',
      'stain',
      'caulk gun',
      'drill',
      '1-5/8 in screws',
      ...(shutters ? SHUTTER_NEEDS : []),
    ],
    how: [
      'Stain the siding, bottom edges and cut edges first. Let it dry.',
      "Screw hardware cloth over each window opening from the inside, the long one too. A window screen won't stop a raccoon.",
      "Run caulk behind each window's flange along the top and sides, not the bottom. Screw the window on, then put its trim around it.",
      ...(shutters
        ? [
            'Put up the trim at the other openings, then hang each shutter on two small hinges. Its bolt slides up into the trim, through a 1/2 in hole.',
          ]
        : []),
      `Put up the corner boards. The ones on the front${run ? '' : ' and back'} cover the edges of the ones on the sides. Then fit the boards around the door.`,
      'Caulk where trim meets siding, except along the bottom.',
    ],
    check: "Every window opens, and you can't push a finger past the mesh at any edge.",
  };

  const nests: Draft = {
    id: 'nests',
    title: 'Build the nest box',
    adds: isIn('nests-right'),
    from: [1, -0.75, 0.55],
    needs: [
      'Drill',
      'level',
      '3 in screws',
      '1-5/8 in screws',
      'two small hinges',
      'two toggle latches',
    ],
    how: [
      'Screw the frame together: two rails with an arm between them at each end. Screw it to the sill, with its top 1/2 in below the opening, and a cleat under each end, into the floor frame.',
      'Screw the ends to the frame, the cleats and the wall. Then add the front, the floor and the two dividers, which reach through the wall.',
      'Screw the lip across the inside of the opening to hold the bedding.',
      `Screw the ${roof === 'metal' ? 'roof panels' : 'shingles'} to the lid. Hinge the lid to the board above it, screwed into the header.`,
      'Lay the rubber strip over the hinge joint. Fasten it to the hinge board only, so the lid can lift.',
      'Trim the front, then add the latches.',
    ],
    check: 'The lid opens without catching, and both latches pull it down tight.',
  };

  const door: Draft = {
    id: 'door',
    title: 'Hang the door',
    adds: (p) => p.assembly === 'doors' && p.name !== 'Walk-in door',
    places: (p) => p.name === 'Walk-in door',
    from: [0.35, -1, 0.25],
    needs: ['Drill', 'clamps', '1-5/8 in screws', 'three 6 in T-hinges', BOLTS],
    how: [
      'Screw the 2x3 frame to the back of the piece you cut out of the front: a stile down each side and three rails between them. Leave 1 in of siding showing all around.',
      'Glue and screw the 1x4s to its face: one down each side, then one across the top and one across the bottom.',
      'Set the door in its hole with an even gap all around. Screw the hinges through the 1x4s into the door, and through the trim into the stud.',
      'Add both bolts and clip them.',
    ],
    check:
      'The door swings freely and stays where you leave it. If it swings by itself, check that the front wall is plumb.',
  };

  const inside: Draft = {
    id: 'inside',
    title: 'Fit the roosts, chicken door and ramp',
    adds: isIn('roost', `pop-door-${popSide}`, 'ramp'),
    from: [-0.6, -1, 0.9],
    hides: (p) =>
      overhead(p) ||
      p.assembly.startsWith('run') ||
      isIn('wall-front', 'wall-left', 'windows-left', 'trim-left', 'trim-front', 'doors')(p),
    needs: ['Drill', 'level', '3 in screws', '1-5/8 in screws', DOOR_NEEDS],
    how: [
      `Screw a cleat across the studs on each side wall, with its top ${inches(roostUp)} above the floor. It starts ${marks(parts, 1, 'Roost cleat', 'roost')} from the front.`,
      'Rest the two roosts on the cleats, wide face up, and screw them down from above. Round their top edges with sandpaper first.',
      ...chickenDoor(`${popSide} wall`),
      'Screw the ramp block to the wall under the chicken door, into the framing. Screw the cleats to the ramp, then hinge its top to the block.',
    ],
    check: 'Push down hard on the middle of each roost. Nothing moves.',
  };

  const mesh: Draft = {
    id: 'gate',
    title: 'Close in the run',
    adds: (p) => isIn('gate', 'apron')(p) || (isIn('run-back', 'base')(p) && p.layer === 'mesh'),
    from: BACK,
    needs: ['Tin snips', 'gloves', 'drill', 'mesh screws and washers', 'two 6 in T-hinges', BOLTS],
    how: [
      'Screw the gate together flat. Its brace runs from the bottom hinge up to the latch side. Cover it with hardware cloth, hang it and add both bolts.',
      'Cover the end of the run with hardware cloth, up to the roof.',
      'From inside the run, close the gap under the back of the coop with hardware cloth, from the ground up to the floor frame.',
      'Lay a 24 in strip flat on the ground around the outside of the run. Screw its inner edge to the bottom rails, and cover it with soil or stones. It stops anything that digs.',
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
      TIGHTEN,
      DOOR_BEDDING,
    ],
    check: CLIPPED,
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
