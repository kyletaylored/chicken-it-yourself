import { formatInches, type Layout, type Part } from '../../../engine';
import { bounds, type Vec3 } from '../../../engine/geometry';
import { plural } from '../../text';
import { BACK, END_WALLS, flatRafter, FRONT, isIn, marks, ROOF_BOARDS, type Draft } from './shared';

const porchPaver = (p: Part) => /-PAVER-P\d$/.test(p.id);
const HATCH_FRAME = new Set(['Short rafter', 'Hatch crosspiece', 'Hatch stop']);
const board = (p: Part) => ROOF_BOARDS.has(p.name) || p.name === 'Sheathing beside the hatch';
const rubber = (p: Part) => p.material === 'RUBBER' && p.assembly === 'roof';
const HATCH_SIDE: Vec3 = [1, -0.55, 0.6];

export function aframe({ design, parts, facts }: Layout): Draft[] {
  const notch = flatRafter(parts).notches[0]!;
  const inches = formatInches;
  const box = (name: string) => bounds(parts.find((p) => p.name === name)!.shape);
  const deck = parts.filter((p) => p.assembly === 'deck' && p.layer === 'frame');
  const size = (axis: 0 | 1) => Math.max(...deck.map((p) => bounds(p.shape).max[axis]!));
  const lap = box('End plate').min[2]! - box('End siding').min[2]!;
  const past = -box('Ridge board').min[1]!;
  const roostTop = box('Roost').min[2]! - box('End plate').min[2]!;
  const vinyl = design.floor === 'vinyl';

  return [
    {
      id: 'cut',
      title: 'Cut and label the pieces',
      needs: ['Circular saw', 'speed square', 'marker', 'brush'],
      how: [
        'Cut the framing first and write each label on its piece. Cut trim last, and check it against the coop before you do.',
        `Make one rafter and use it as the pattern for the rest. The ridge end is too steep for a miter saw, so mark 27° off the edge of the board and cut it with a circular saw. Cut the low end square.`,
        `For the notch, measure along the lower edge from the ridge end and mark ${inches(notch.from)} and ${inches(notch.to)}. Cut ${inches(notch.level)} level from the first mark and ${inches(notch.plumb)} plumb from the second.`,
        'The four fly rafters are the same, without the notch.',
        'Stain or paint the trim boards on every side while they lie flat.',
      ],
      check: 'Two rafters held against a scrap of ridge board meet it with no gap.',
    },
    {
      id: 'base',
      title: 'Build the base',
      adds: (p) =>
        (p.assembly === 'base' && !porchPaver(p)) || (p.assembly === 'deck' && p.layer === 'frame'),
      from: [0.75, -1, 0.35],
      needs: [
        'Drill',
        '4 ft level',
        'shovel',
        '3 in screws',
        plural(facts.anchors ?? 0, 'ground anchor'),
      ],
      how: [
        'Call 811 a few days before you dig or put in anchors. They mark buried lines for free.',
        `Lay the frame upside down on flat ground. The joists run front to back and start ${marks(parts, 0, 'Deck joist', 'deck')} from the left. Put two 3 in screws through the rim into each end.`,
        'Stand a leg in each corner and one in the middle of the front and back, tight against the frame. Use four screws each.',
        'Screw the braces between the corner legs and the frame, two on each side of the coop.',
        'Set the pavers flush with the ground and level with each other. Dig out the high ones; never shim under a leg.',
        'Turn the base over onto the pavers, one under each leg. Put in a ground anchor beside each corner leg, and strap it to the frame.',
      ],
      check: `The top is level both ways, and both diagonals measure ${inches(Math.hypot(size(0), size(1)))}, within 1/8 in of each other.`,
    },
    {
      id: 'floor',
      title: 'Lay the floor',
      adds: (p) => p.assembly === 'deck' && p.layer === 'floor',
      needs: [
        'Drill',
        '1-5/8 in screws',
        ...(vinyl ? ['utility knife', 'notched trowel', 'vinyl adhesive'] : []),
      ],
      how: [
        'Put the full piece of plywood at the front and the two smaller ones behind it. Their joint sits on the middle joist.',
        'Screw it down every 6 in around the edges and every 12 in along the joists.',
        ...(vinyl
          ? [
              'Draw lines 1-1/2 in from the sides, where the rafters land, and 2-1/2 in from the front and back, where the walls stand.',
              'Glue the vinyl down inside the lines, then cover it with cardboard until the coop is done.',
            ]
          : []),
      ],
      check: 'The plywood is flush with the frame on all four sides, and no screw heads stick up.',
    },
    {
      id: 'end-walls',
      title: 'Build the front and back walls',
      adds: END_WALLS,
      apart: true,
      needs: ['Drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws', 'mesh screws'],
      how: [
        'Lay each wall out flat. All the studs stand on the plate, with their tops cut to the slope of the roof.',
        `On both walls, a stud goes behind each joint in the siding, ${marks(parts, 0, 'End stud, at the siding joint', 'wall-front')} from the left edge of the floor.`,
        'On the front, the two long studs stand on both sides of the middle. The four crosspieces between them make the openings for the chicken door and the window.',
        'On the back, a stud goes on each side of the nest box opening, with a crosspiece below it and one above. The short studs stand on the upper one, with the vent opening between them.',
        `Lay the siding on, grooves up and down: the sheet with the point in the middle, then a triangle on each side. It hangs ${inches(lap)} below the plate.`,
        'Turn the walls over and cut the openings out of the siding, following the framing. Screw hardware cloth over the vent opening from the inside.',
      ],
      check: 'Lay one wall on the other. Their sloped edges and the notches at the top line up.',
    },
    {
      id: 'stand',
      title: 'Stand the walls',
      places: END_WALLS,
      needs: ['A helper', 'level', 'scrap boards', '3 in screws', '1-5/8 in screws'],
      how: [
        'Stand the front wall on the floor, flush with its edge, with the siding hanging down over the frame. The plate stops 2-1/4 in short of each side.',
        'Screw the plate through the floor into the frame, every 12 in. Screw the bottom edge of the siding to the frame too.',
        'Brace the wall with two long scrap boards down to the floor. Leave them on until the roof is framed.',
        'Do the same with the back wall.',
      ],
      check: 'Both walls are plumb, and a string from notch to notch at the top is level.',
    },
    {
      id: 'roof-frame',
      title: 'Put up the rafters',
      adds: (p) => p.assembly === 'roof-frame' && !HATCH_FRAME.has(p.name),
      from: HATCH_SIDE,
      needs: ['A helper', 'ladder', 'level', '3 in screws', 'rafter ties', 'hardware cloth'],
      how: [
        `Set the ridge board in the notches at the top of both walls, with ${inches(past)} hanging past the framing at each end. Hold it up in the middle with a scrap board.`,
        'Put up the rafters behind the siding first, one on each side. Each notch sits on the edge of the floor, and the rafter hangs past it.',
        `Then do the rest. On the left they start ${rafterMarks(parts, 'L')} from the front. On the right they start ${rafterMarks(parts, 'R')}, so the gap in the middle is where the hatch goes.`,
        'Fasten every rafter to the floor frame with a metal rafter tie, and to the ridge with two 3 in screws from each side. Then screw the edges of the siding to the rafters behind them.',
        'Screw the fly rafters to the ends of the ridge. They hang free until the roof boards go on.',
        'Screw the litter boards to the edge of the floor, between the rafters. Close the gaps outside them with hardware cloth, but leave the hatch open. This is where fresh air comes in.',
      ],
      check: 'The ridge is straight and level, and every rafter sits tight in its notch.',
    },
    {
      id: 'hatch-frame',
      title: 'Frame the hatch opening',
      adds: (p) => HATCH_FRAME.has(p.name),
      from: HATCH_SIDE,
      needs: ['Drill', 'framing square', 'clamps', '3 in screws', '1-5/8 in screws'],
      how: [
        `Screw the upper crosspiece between the two rafters, ${inches(hatchTop(parts))} down their lower edge from the ridge end. Then fit the short rafter from the ridge to the middle of it.`,
        'Screw the lower crosspiece between the same rafters, tight against the edge of the floor frame.',
        'Screw a 1x2 stop to the inside of each rafter, 3/8 in below its top edge. That leaves room for the foam strip.',
      ],
      check:
        'Both diagonals of the opening match within 1/8 in. The hatch only fits if it is square.',
    },
    {
      id: 'roof-boards',
      title: 'Close in the roof',
      adds: (p) => p.assembly === 'roof' && board(p),
      from: HATCH_SIDE,
      needs: ['A helper', 'ladder', 'drill', '1-5/8 in screws'],
      how: [
        'Screw the fascia boards to the low ends of the rafters. On the right they stop at the hatch opening.',
        'Screw the rake boards to the outside of the fly rafters.',
        'Lay the plywood from the bottom up, with its long side across the rafters. It covers the top edges of the fascia and rake boards.',
        'On the right, one strip goes above the hatch and a narrow piece on each side of it, flush with the opening.',
        'Screw it down every 6 in around the edges and every 12 in along the rafters.',
      ],
      check: 'The hatch opening is still square, and no plywood sticks out into it.',
    },
    {
      id: 'roofing',
      title: 'Put on the roofing',
      adds: (p) => p.assembly === 'roof' && !board(p) && !rubber(p),
      from: HATCH_SIDE,
      needs: [
        'A helper',
        'ladder',
        'gloves',
        'tin snips',
        'gasketed screws',
        'foam strips',
        'butyl tape',
        'underlayment',
      ],
      how: [
        'Follow "Keeping rain out" above, from the first layer to the ridge. The order is what keeps water out.',
        'Work from a ladder, not from the roof.',
        'Whole 8 ft panels cover the left side. On the right, cut one panel in three for above the hatch, and rip one in two for beside it.',
        'Slide the narrow panels 4 in up under the ones above the hatch. Leave the bottom row of screws there out for now, so the rubber strip can go under.',
      ],
      check:
        'The panels beside the hatch stop 7/8 in short of the opening, so the hatch can lap over them.',
    },
    {
      id: 'hatch',
      title: 'Build and hang the hatch',
      adds: (p) => p.assembly === 'hatch' || rubber(p),
      from: HATCH_SIDE,
      needs: [
        'A helper',
        'drill',
        '1-5/8 in screws',
        'gasketed screws',
        'foam weatherstrip',
        'two pairs of hinges',
        'gas struts',
        'two latches',
      ],
      how: [
        'Screw the ribs across the back of the plywood, with 1-3/8 in left clear on both sides for the stops. Screw the edge board to the last rib, under the low edge.',
        'Run foam weatherstrip along the stops and the lower crosspiece. Set the hatch in the opening with a 1/8 in gap all around. It lies level with the roof.',
        'Screw the hinges across the top joint, into the upper crosspiece and the first rib.',
        'Screw the two panels on, so they lap 2 in over the panels on each side. Keep butyl tape and screws out of those laps.',
        'Cut a 10 in strip of rubber. Tuck it 4 in under the panels above, put their screws in, and lay the rest over the hinges, on top of the hatch.',
        'Fit the gas struts and both latches. The hatch weighs about 55 lb, so prop it open as well whenever you lean in.',
      ],
      check:
        'The hatch opens without rubbing, and lies level with the roof when both latches are shut.',
    },
    {
      id: 'trim',
      title: 'Stain the siding, then fit the window, vent and trim',
      adds: isIn('windows-front', 'windows-back', 'trim-front'),
      from: [0.4, -1, 0.3],
      needs: ['Brush or roller', 'stain', 'caulk gun', 'drill', '1-5/8 in screws'],
      how: [
        'Stain the siding, bottom edges and cut edges first. Let it dry.',
        'Drill the holes in the acrylic a little bigger than the screws, because it grows in the sun. Run caulk around the opening, then screw it on.',
        'Put the trim around the window and the chicken door.',
        'On the back, screw the vent over its opening, with caulk along the top and sides.',
      ],
      check: 'Water from a hose runs off the window and the vent, and none gets inside.',
    },
    {
      id: 'nests',
      title: 'Build the nest box',
      adds: isIn('nests-back'),
      from: BACK,
      needs: [
        'Drill',
        'level',
        '3 in screws',
        '1-5/8 in screws',
        'a pair of hinges',
        'a short chain',
        'two latches',
      ],
      how: [
        'Screw the frame together: two rails with an arm between them at each end. Screw it to the crosspiece below the opening, with its top 1/2 in lower, and a cleat under each end, into the floor frame.',
        'Screw the ends to the frame, the cleats and the wall. Then add the front, the floor and the divider, which reaches through the wall.',
        'Screw the lip across the inside of the opening to hold the bedding.',
        'Screw the roof panels to the lid. Hinge the lid to the board above it, screwed into the studs.',
        'Lay the rubber strip over the hinge joint. Fasten it to the hinge board only, so the lid can lift.',
        'Trim the front and add the latches. Fit a chain that stops the lid at about 70°, before it reaches the edges of the roof.',
      ],
      check: 'The lid opens until the chain stops it, without touching the roof.',
    },
    {
      id: 'porch',
      title: 'Build the porch',
      adds: (p) => p.assembly === 'porch' || porchPaver(p),
      from: FRONT,
      needs: ['Drill', 'level', 'shovel', '3 in screws'],
      how: [
        'Screw one porch rim through the siding into the floor frame, 1-1/2 in below the top of the floor.',
        'Set the two pavers level with the others. Stand the legs on them, inside the corners of the porch.',
        'Screw the joists between the two rims and the legs to the frame.',
        'Lay the five boards across the joists, 1/4 in apart, with two screws at each joist.',
      ],
      check: 'The porch is level with the floor inside, and does not rock.',
    },
    {
      id: 'inside',
      title: 'Fit the roosts, chicken door and ramp',
      adds: isIn('roost', 'pop-door-front', 'ramp'),
      from: [0.8, -1, 0.7],
      hides: (p) =>
        isIn('roof', 'roof-frame', 'hatch', 'wall-front', 'windows-front', 'trim-front')(p),
      needs: ['Drill', '3 in screws', '1-5/8 in screws', 'pop door track and cord'],
      how: [
        `Screw two ${inches(roostTop)} legs under each roost, 2 in from its ends, with the wide face of the roost up. Round its top edges with sandpaper first.`,
        'Stand one roost near the front and one near the back. They are not fastened, so they lift out through the hatch for cleaning.',
        "Fit the chicken door's track inside the front wall, and run its cord to where you can reach it.",
        'Screw the cleats to the ramp, then hook or hinge its top to the front of the porch.',
      ],
      check: 'The chicken door slides all the way up, and both roosts stand steady.',
    },
    {
      id: 'last',
      title: 'Check it before the hens move in',
      from: HATCH_SIDE,
      needs: ['Flashlight', 'tape measure', 'a hose'],
      how: [
        'Shut everything and look for light from inside. Close any gap over 1/2 in with hardware cloth.',
        'Run your hand over the inside for screw tips and wire ends.',
        'Spray the roof, the joint above the hatch and both sides of it with a hose, then look for drips.',
        'Tighten the straps on the ground anchors. Check them again after the first big wind.',
        'Add 2 to 3 in of bedding, but keep it out of the chicken door track.',
      ],
      check: 'Every latch takes two steps to open. Raccoons can manage one.',
    },
  ];
}

function rafterMarks(parts: readonly Part[], side: 'L' | 'R'): string {
  const mine = parts.filter((p) => p.name === 'Rafter' && p.id.includes(`-RAFTER-${side}-`));
  return marks(mine, 1, 'Rafter', 'roof-frame');
}

/** Down the lower edge of a rafter, from its ridge end to the top of the hatch's crosspiece. */
function hatchTop(parts: readonly Part[]): number {
  const [, foot, end] = parts.find((p) => p.name === 'Short rafter')!.shape.profile;
  return Math.hypot(foot![0] - end![0], foot![1] - end![1]);
}
