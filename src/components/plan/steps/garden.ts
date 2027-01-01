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
  SHUTTERS,
  SHUTTER_NEEDS,
} from './shared';

export function garden(layout: Layout): Draft[] {
  return [cutStep(layout), ...walkInSteps(layout)];
}

function cutStep({ design, parts }: Layout): Draft {
  const inches = formatInches;
  const notch = flatRafter(parts).notches[0]!;
  const run = design.run.kind !== 'none';
  return {
    id: 'cut',
    title: 'Cut and label the pieces',
    needs: ['Saw', 'speed square', 'marker', 'brush'],
    how: [
      'Cut the framing first and write each label on its piece. Cut trim last, and check it against the coop before you do.',
      `Make one rafter and use it as the pattern for the rest. Cut 37° at the ridge end and square at the low end. For the notch, measure along the lower edge from the ridge end and mark ${inches(notch.from)} and ${inches(notch.to)}. Cut ${inches(notch.level)} level from the first mark and ${inches(notch.plumb)} plumb from the second.`,
      'The four fly rafters are the same, without the notch.',
      `Cut the tops of the door studs${run ? ', gable studs and gate studs' : ' and gable studs'} at 37°, so they fit under the rafters.`,
      'Stain or paint the trim boards on every side while they lie flat.',
    ],
    check: 'Two rafters held against a scrap of ridge board meet it with no gap.',
  };
}

/** Everything after cutting. The other walk-in coops on skids change some of it. */
export function walkInSteps({ design, parts, facts }: Layout): Draft[] {
  const { windows, roof, floor } = design;
  const run = design.run.kind !== 'none';
  const inches = formatInches;
  const named = (name: string) => parts.filter((p) => p.name === name).map((p) => bounds(p.shape));
  const low = (name: string, axis: 0 | 1 | 2) => Math.min(...named(name).map((b) => b.min[axis]!));
  const high = (name: string, axis: 0 | 1 | 2) => Math.max(...named(name).map((b) => b.max[axis]!));
  const [width, depth] = [high('Deck plywood', 0), high('Deck plywood', 1)];
  const lap = low('Side plate', 2) - low('Side siding', 2);
  const back = run ? high('Run end rail', 1) : depth;
  const ridges = named('Ridge board');
  const roostUp = high('Roost cleat', 2) - high('Deck plywood', 2);
  const long = named('Shed window 10 x 35').length > 0;
  const vent = parts.some((p) => p.material === 'VENT');
  const openings = windows.count > 0 || long;
  const frontWindows = parts.some((p) => p.assembly === 'windows-front');
  /** With a run, the coop's back is finished before the run closes it in. */
  const backTrim = isIn('trim-back');
  const overhead = isIn('roof', 'roof-frame');
  const anchors = facts.anchors ?? 0;
  const popSide = parts.some((p) => p.assembly === 'pop-door-left') ? 'left' : 'back';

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
      `Lay each wall out flat. On the left wall the studs start ${marks(parts, 1, 'Side stud', 'wall-left')} from the front.`,
      `On the right wall they start ${marks(parts, 1, 'Side stud', 'wall-right')} from the front. The nest box opening sits in the wide gap: a jack beside each middle stud, the doubled header on the jacks, the sill between them, and ${long ? 'the frame of the long window' : 'the short stud'} on top.`,
      ...(long
        ? [
            'The long window gets a jack at each end, standing on the nest header. Its own doubled header goes on them, tight under the top plate. Below it go a sill, a side at each end of the window, and the short stud in the middle.',
          ]
        : []),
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
    adds: (p) => END_WALLS(p) || p.name === 'Walk-in door',
    apart: true,
    needs: ['Drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws'],
    how: [
      `For the front, put an end stud at each end. The door studs start ${marks(parts, 0, 'Door stud', 'wall-front')} from the left edge of the floor. A jack goes inside each one, with the doubled header on the jacks and the ridge post on the header. The bottom and top plates stop at the doorway.`,
      `For the back, looking from the front, the studs start ${marks(parts, 0, 'End stud', 'wall-back')} from the left edge of the floor. Put the two gable studs${vent ? '' : ' and the ridge post'} on the top plate${run ? ', and the blocks above and below the chicken door' : ''}.`,
      ...(vent
        ? [
            'For the vent, stand the two jacks on the top plate, right over the two middle studs, which carry the ridge. Put the doubled header on them, the ridge post on its middle, and the sill between them. Cut the opening out of the siding.',
          ]
        : []),
      `Before the front siding goes on, cut the door out of the middle sheet in one careful piece, 3/4 in bigger than the doorway on the sides and top. Its edges will sit over the framing, so you can't cut it later.`,
      `Lay the three sheets on each wall. They stick out 3-1/2 in past the frame on both sides and hang ${inches(lap)} below it. The notch at the peak fits around the top of the ridge post.`,
      ...(frontWindows || run
        ? [
            `Turn the walls over and cut the ${frontWindows ? (run ? 'front windows and the chicken door' : 'front windows') : 'chicken door'} out of the siding, following the framing.`,
          ]
        : []),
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
      'Frame the end flat, with the ridge post on the middle of the gate header. Stand it between the sides and screw it to them.',
      ...(named('Run ridge post').length
        ? [
            'Stand the tall post on its paver in the middle of the run. Brace it plumb until the ridge is on.',
          ]
        : []),
      `Put in the other ${anchors - 4} ground anchors along the run, the last two at the far corners, and strap them to the frame.`,
    ],
    check: 'The top plates of the run are level with the top plates of the coop, end to end.',
  };

  const roofFrame: Draft = {
    id: 'roof-frame',
    title: 'Frame the roof',
    adds: isIn('roof-frame'),
    needs: ['A helper', 'ladder', 'level', '3 in screws', 'rafter ties', 'hardware cloth'],
    how: [
      `Set the ridge board in the notches, on the ridge posts, with ${inches(-low('Ridge board', 1))} hanging past the framing at the front and ${inches(high('Ridge board', 1) - back)} at the back.${
        ridges.length > 1 ? ' Its lengths meet over posts.' : ''
      } Screw it to the posts.`,
      'Put up the rafters in pairs, one on each side, starting at the front wall and then every 24 in. Each notch sits on the top plate with its heel outside it.',
      'Fasten every rafter to the plate with a metal rafter tie, and to the ridge with two 3 in screws from each side.',
      'There are no ceiling ties. The ridge posts hold up the peak, so screw them in well.',
      'Screw the fly rafters to the ends of the ridge. They hang free until the next step.',
      'Close each gap between the rafters, above the top plates, with hardware cloth. This is where the coop breathes, so leave it open to the air.',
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
      'Follow "Keeping rain out" above, from the first layer to the ridge. The order is what keeps water out.',
      'Work from a ladder, not from the roof.',
      ...(roof === 'metal'
        ? ['Cut each 10 ft panel in half. The nest box lid needs two short pieces as well.']
        : ['Save enough shingles for the nest box lid.']),
    ],
    check: 'Run a hose on the ridge for five minutes. The plywood stays dry underneath.',
  };

  const trim: Draft = {
    id: 'trim',
    title: `Stain the siding, then fit the ${openings ? 'windows and trim' : 'trim'}`,
    adds: (p) => /^(windows|trim)-/.test(p.assembly) && !(run && backTrim(p)),
    needs: [
      'Brush or roller',
      'stain',
      'caulk gun',
      'drill',
      '1-5/8 in screws',
      ...(windows.count && windows.type === 'shutter' ? SHUTTER_NEEDS : []),
    ],
    how: [
      'Stain the siding, bottom edges and cut edges first. Let it dry.',
      ...(!windows.count
        ? []
        : windows.type === 'slider'
          ? [
              "Screw hardware cloth over each window opening from the inside. A window screen won't stop a raccoon.",
              "Run caulk behind the window's flange along the top and sides, not the bottom. Screw the window on, then put its trim around it.",
            ]
          : [SHUTTERS]),
      ...(long
        ? [
            "Caulk behind the long window's flange along the top and sides, screw it on, then trim it. It doesn't open, so it needs no hardware cloth.",
          ]
        : []),
      ...(vent
        ? [
            'Screw hardware cloth over the vent opening from the inside. Caulk the top and sides of the vent, then screw it on.',
          ]
        : []),
      `Put up the corner boards. The ones on the front${run ? '' : ' and back'} cover the edges of the ones on the sides.`,
      'Fit the skirt boards between them, then the boards around the door.',
      'Caulk where trim meets siding, except along the bottom.',
    ],
    check: windows.count
      ? `Every window ${long ? 'but the long one ' : ''}opens, and you can't push a finger past the mesh at any edge.`
      : 'No bare siding edges show at the corners.',
  };

  const nests: Draft = {
    id: 'nests',
    title: 'Build the nest box',
    adds: isIn('nests-right', 'nests-left'),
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
      'Glue and screw the 1x4s to its face. The long brace runs from the bottom hinge up to the latch side, and the two short ones finish the X.',
      'Set the door in its hole with an even gap all around. Screw the hinges through the 1x4s into the door, and through the trim into the stud.',
      'Add both bolts and clip them.',
    ],
    check:
      'The door swings freely and stays where you leave it. If it swings by itself, check that the front wall is plumb.',
  };

  const inside: Draft = {
    id: 'inside',
    title: 'Fit the roosts, chicken door and ramp',
    adds: isIn('roost', 'pop-door-left', 'pop-door-back', 'ramp'),
    from: [-0.6, -1, 0.9],
    hides: (p) =>
      overhead(p) ||
      isIn('wall-front', 'windows-front', 'trim-front', 'doors')(p) ||
      (popSide === 'left' && isIn('wall-left', 'windows-left', 'trim-left')(p)) ||
      p.assembly.startsWith('run'),
    needs: ['Drill', 'level', '3 in screws', '1-5/8 in screws', DOOR_NEEDS],
    how: [
      `Screw a cleat across the studs on each side wall, with its top ${inches(roostUp)} above the floor. It starts ${marks(parts, 1, 'Roost cleat', 'roost')} from the front.`,
      'Rest the two roosts on the cleats, wide face up, and screw them down from above. Round their top edges with sandpaper first.',
      ...chickenDoor(`${popSide} wall`),
      'Screw the cleats to the ramp, then hook or hinge its top under the chicken door.',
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
      'Cover the end of the run with hardware cloth, up into the peak.',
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
