import { formatInches, type Layout } from '../../../engine';
import { bounds } from '../../../engine/geometry';
import {
  addOnRunSteps,
  floorStep,
  insideStep,
  lastStep,
  RIDGE_ACROSS,
  standStep,
  trimStep,
  underSteps,
} from './raised';
import { barnDoors, hungNests, steepBoards, steepRoofing } from './farmhouse';
import {
  BACK,
  DIG,
  END_WALLS,
  flatRafter,
  FRONT,
  isIn,
  marks,
  rafterKinds,
  SIDE_WALLS,
  type Draft,
} from './shared';

const inches = formatInches;

/** The long walls are the front and back. The peaked ends stand between them. */
export function saltbox(layout: Layout): Draft[] {
  const { design, parts } = layout;
  const [front, back] = rafterKinds(parts).map((kind) => flatRafter(kind).notches[0]!);
  const notch = (n: typeof front) => `${inches(n!.from)} and ${inches(n!.to)}`;
  const top = (name: string) => bounds(parts.find((p) => p.name === name)!.shape).max;
  const [width, depth] = top('Deck plywood');
  const low = (name: string) => bounds(parts.find((p) => p.name === name)!.shape).min;
  const lap = inches(low('Front plate')[2] - low('Front siding')[2]);
  const past = inches(-low('Ridge board')[0]);
  const rafters = marks(parts, 0, 'Rafter', 'roof-frame');
  const windows = design.windows.count > 0;

  const cut: Draft = {
    id: 'cut',
    title: 'Cut and label the pieces',
    needs: ['Saw', 'speed square', 'marker', 'brush'],
    how: [
      'Cut the framing first and write each label on its piece. Cut trim last, and check it against the coop before you do.',
      'The front rafters are short and the back ones long. Make one of each and use it as the pattern for the rest. Cut 37° at the ridge end and square at the low end.',
      `For the notch, measure along the lower edge from the ridge end. Mark ${notch(front)} on the short one, and ${notch(back)} on the long one. On both, cut ${inches(front!.level)} level from the first mark and ${inches(front!.plumb)} plumb from the second.`,
      'The four fly rafters are the same, without the notch.',
      'Stain or paint the trim boards on every side while they lie flat.',
    ],
    check:
      'A short and a long rafter held against a scrap of ridge board both meet it with no gap.',
  };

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
      'Stand a leg in each corner and one in the middle of each long side, tight inside the frame. Use four screws each.',
      'Screw the braces between the corner legs and the frame, two on each side of the coop.',
      'Screw the base rails and ties around the feet of the legs.',
      'Set the pavers flush with the ground and level with each other. Dig out the high ones; never shim under a leg.',
      'Turn the base over onto the pavers, one under each leg. Put in a ground anchor beside each corner leg, and strap it to the frame.',
    ],
    check: `The top is level both ways, and both diagonals measure ${inches(Math.hypot(width, depth))}, within 1/8 in of each other.`,
  };

  const long: Draft = {
    id: 'long-walls',
    title: 'Build the front and back walls',
    adds: (p) => END_WALLS(p) || p.name === 'Access door',
    apart: true,
    needs: ['Drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws'],
    how: [
      `Lay each wall out flat. The front studs start ${marks(parts, 0, 'Front stud', 'wall-front')} from the left, and the back ones ${marks(parts, 0, 'Back stud', 'wall-back')}. The back wall is the shorter one.`,
      'On the front, the doubled header sits on a jack beside each inner stud, with the curb between the jacks.',
      ...(windows
        ? [
            'Measure your windows now. Set the window blocks and sides to the opening their maker asks for.',
          ]
        : []),
      'Before the front siding goes on, cut the doors out of its two sheets, 3/4 in bigger than the opening all around. The joint between the sheets splits them. Those two pieces are the doors.',
      `Square each frame, then lay the siding on it, grooves up and down. It is flush at the top and both ends, and hangs ${lap} below the bottom plate. Screw it every 6 in around the edges and every 12 in along the studs.`,
      ...(windows ? ['Turn each wall over and cut the window openings out of the siding.'] : []),
    ],
    check: 'Both diagonals of each frame match within 1/8 in before the siding goes on.',
  };

  const ends: Draft = {
    id: 'end-walls',
    title: 'Build the end walls',
    adds: SIDE_WALLS,
    apart: true,
    from: [0.9, -1, 0.7],
    needs: ['Drill', 'framing square', 'jigsaw', '3 in screws', '1-5/8 in screws'],
    how: [
      'On the left, build the nest box opening between the corner studs: a jack beside each side stud, the doubled header on the jacks and the sill between them.',
      `On the right, the studs start ${marks(parts, 1, 'End stud, under the header', 'wall-right')} from the front. The doubled header lies across their tops, in place of a top plate. The blocks go above and below the chicken door.`,
      `Stand a ridge post on top of each wall, starting ${marks(parts, 1, 'Ridge post', 'wall-left')} from the front. On the left, put the short stud right under it, down to the header.`,
      `Cut each sheet of siding to the two slopes. It is ${parts.find((p) => p.name === 'End siding')!.note}.`,
      `Lay it on. It sticks out 3-1/2 in past the frame on both sides and hangs ${lap} below it. Turn the wall over and cut out its openings.`,
    ],
    check: 'The top of each ridge post is level with the bottom of the notch in the siding.',
  };

  const roofFrame: Draft = {
    id: 'roof-frame',
    title: 'Frame the roof',
    adds: isIn('roof-frame'),
    needs: ['A helper', 'ladder', 'level', '3 in screws', 'rafter ties', 'hardware cloth'],
    how: [
      `Set the ridge board in the notches, on the two ridge posts, with ${past} hanging past the framing at each end. Screw it to the posts.`,
      `Put up the rafters in pairs, a short one in front and a long one behind. They start ${rafters} from the left. Each notch sits on the wall with its heel outside the siding.`,
      'Fasten every rafter to the wall with a metal rafter tie, and to the ridge with two 3 in screws from each side.',
      'Screw the fly rafters to the ends of the ridge. They hang free until the next step.',
      'Close each gap between the rafters, above the front and back walls, with hardware cloth. This is where the coop breathes, so leave it open to the air.',
    ],
    check:
      'The ridge is straight and level. It carries the roof, so this coop needs no ceiling ties.',
  };

  const trim = trimStep(layout, RIDGE_ACROSS);
  if (windows)
    trim.how.splice(
      -1,
      0,
      'Screw the flower boxes together and put them up under the front windows, with 3 in screws into the studs.',
    );
  const inside = insideStep(layout);
  inside.how[0] =
    'On the left and right walls, screw a cleat across the studs from the middle to the back corner, with its top 24 in above the floor.';

  return [
    cut,
    base,
    floorStep(layout),
    ...underSteps(layout),
    long,
    ends,
    standStep(layout, RIDGE_ACROSS),
    roofFrame,
    steepBoards,
    steepRoofing(
      design.roof,
      'Cut two of the 10 ft panels into two 49-1/2 in pieces each. What is left of both covers the nest box lid. Cut the other two into one more long piece and five of 30 in.',
    ),
    trim,
    { ...hungNests(design.roof, 2), from: [-1, -0.75, 0.55] },
    barnDoors(true),
    inside,
    ...addOnRunSteps(layout),
    lastStep(design.run.kind === 'none' ? FRONT : BACK),
  ];
}
