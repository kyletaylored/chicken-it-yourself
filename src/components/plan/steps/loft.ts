import { formatInches, type Layout } from '../../../engine';
import { bounds } from '../../../engine/geometry';
import { farmhouse, steepRoofing } from './farmhouse';
import { DIG, flatRafter, marks, type Draft } from './shared';

const inches = formatInches;

/** Built like the Farmhouse with a run, at half the length and with a steeper roof. */
export function loft(layout: Layout): Draft[] {
  const { design, parts } = layout;
  const notch = flatRafter(parts).notches[0]!;
  const size = bounds(parts.find((p) => p.name === 'Deck plywood')!.shape).max;
  const past = inches(-bounds(parts.find((p) => p.name === 'Ridge board')!.shape).min[1]);
  const peak =
    'In the peak, stand two studs 12 in apart on the top of the wall, with a crosspiece above and below the opening. The ridge post goes on the upper one.';

  const changes: Record<string, Partial<Draft>> = {
    cut: {
      how: [
        'Cut the framing first and write each label on its piece. Cut trim last, and check it against the coop before you do.',
        `Make one rafter and use it as the pattern for the rest. Cut 45° at the ridge end and square at the low end. For the notch, measure along the lower edge from the ridge end and mark ${inches(notch.from)} and ${inches(notch.to)}. Cut ${inches(notch.level)} level from the first mark and ${inches(notch.plumb)} plumb from the second.`,
        'The four fly rafters are the same, without the notch.',
        'Stain or paint the trim boards on every side while they lie flat.',
      ],
    },
    base: {
      how: [
        DIG,
        `Lay the frame upside down on flat ground. The joists start ${marks(parts, 1, 'Deck joist', 'deck')} from the front. Put two 3 in screws through the rim into each end.`,
        'Stand a leg in each corner, tight inside the frame. Use four screws each.',
        'Screw the braces between the legs and the frame, two on each side of the coop.',
        'Screw the base rails and ties around the feet of the legs. They hold the mesh later.',
        'Set the pavers flush with the ground and level with each other. Dig out the high ones; never shim under a leg.',
        'Turn the base over onto the pavers, one under each leg. Put in four of the six ground anchors, one beside each leg, and strap it to the frame.',
      ],
      check: `The top is level both ways, and both diagonals measure ${inches(Math.hypot(size[0], size[1]))}, within 1/8 in of each other.`,
    },
    'side-walls': {
      how: [
        `Lay each wall out flat. On the left wall the studs start ${marks(parts, 1, 'Window wall stud', 'wall-left')} from the front. The doubled header lies across their tops, in place of a top plate.`,
        `On the right wall they start ${marks(parts, 1, 'Side stud', 'wall-right')} from the front. The nest box opening sits between the inner two: a jack beside each, the doubled header on the jacks, the sill between them and the short stud on top.`,
        'Put two 3 in screws into every joint.',
        ...(design.windows.count
          ? [
              'Measure your window now. Set the window blocks and sides to the opening its maker asks for.',
            ]
          : []),
        'Square the frame, then lay the siding on it, grooves up and down. It is flush at the top and both ends, and hangs down over the floor frame.',
        'Screw it down every 6 in around the edges and every 12 in along the studs.',
        'Turn the wall over and cut its opening out of the siding, following the framing.',
      ],
    },
    'end-walls': {
      how: [
        `For the front, the studs start ${marks(parts, 0, 'Front stud', 'wall-front')} from the left edge of the coop. The doubled header lies across the tops of all four. The curb goes between the middle two, on the bottom plate.`,
        `For the back, looking at it from the front, they start ${marks(parts, 0, 'Back stud', 'wall-back')} from the left. The blocks go above and below the chicken door.`,
        peak,
        "Before the siding goes on, cut the barn door out of the front sheet in one careful piece, 3/4 in bigger than its opening on every side. Its edges will sit over the studs, so you can't cut it later. That piece is the door.",
        'Lay the siding on. It sticks out 3-1/2 in past the frame on both sides. The notch at the peak fits around the ridge post.',
        'Cut out the square opening in each peak, and the chicken door opening in the back. Screw hardware cloth over the back peak opening from the inside.',
      ],
    },
    'roof-frame': {
      how: [
        `Set the ridge board in the notches, on the three ridge posts, with ${past} hanging past the framing at each end. Screw it to the posts.`,
        'Put up the rafters in pairs, one on each side, starting at the end walls. Each notch sits on the wall with its heel outside the siding.',
        'Fasten every rafter to the wall with a metal rafter tie, and to the ridge with two 3 in screws from each side.',
        'Screw a ceiling tie to the two pairs that have one in the picture, resting on the walls. They stop the roof from pushing the walls apart.',
        'Screw the fly rafters to the ends of the ridge. They hang free until the next step.',
        'Close each gap between the rafters, above the walls, with hardware cloth. This is where the coop breathes, so leave it open to the air.',
      ],
    },
    roofing: steepRoofing(
      design.roof,
      'Cut each 8 ft panel in half. The nest box lid takes two short pieces from one more.',
    ),
  };
  return farmhouse(layout).map((draft) => {
    const draft2 = { ...draft, ...changes[draft.id] };
    if (draft.id === 'trim')
      draft2.how = [
        ...draft.how,
        'Screw the acrylic over the opening in the front peak, on a line of caulk, then put its trim around it. Screw the vent over the one in the back.',
      ];
    return draft2;
  });
}
