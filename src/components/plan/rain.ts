import type { Layout } from '../../engine';

/**
 * The layers that keep rain out, in the order they go on (PRD section 6.4). Each one laps over the
 * one below it on the slope.
 */
export function rainSteps({ design, facts }: Layout): string[] {
  const { roof, roofShape, model } = design;
  const gable = roofShape === 'gable';
  const steep = facts.roofRise >= 4;
  const lowEdges = gable ? 'both low edges' : 'the low edge';
  const plywood = roof === 'shingle' || model !== 'breezeway';
  const lids =
    'Screw the rubber strip to the nest hinge board so it lies over the joint and the lid.';

  const under = plywood
    ? [
        `Run the plywood out to the face of the fascia boards. Nail drip edge along ${lowEdges}, on the bare plywood and down over the board.`,
        steep
          ? 'Roll underlayment over that drip edge, starting at the bottom. Lap each sheet at least 2 in over the one below.'
          : 'Roll two layers of underlayment over that drip edge, because the roof is this shallow: a 19 in strip along the bottom, then full 36 in sheets that each lap 19 in over the one below.',
      ]
    : [
        'This roof has no plywood or underlayment, so the panels and their seals do all the work. Fix drip edge along the low edge, on the last purlin and down over the board.',
      ];

  if (roof === 'shingle')
    return [
      ...under,
      'Nail drip edge up the sloping ends, this time on top of the underlayment. Lap every joint at least 2 in, with the upper piece on top.',
      'Lay starter strip along the low edges and up the sloping ends, then the shingles. Let them hang 1/2 in past the boards on those sides, and never less than 1/4 in past the drip edge.',
      gable
        ? 'Fold cap shingles over the ridge, starting at the end away from the usual wind.'
        : 'Trim the last row level with the front of the high board. Lay the high-edge cap on top of the shingles and down over the board, never under them. Lap and seal its joints.',
      lids,
    ];
  // Under the side trim, ridge cap and nest lid, but before the hatch goes on.
  const hatch =
    model === 'aframe'
      ? [
          'Frame the hatch opening with 2x4s standing on edge on top of the plywood, and screw flashing down the outside of both sides, with its flat leg over the panels beside the opening.',
          'Above the opening, screw the ramp board from the roof plywood up to the top of that frame, and close both ends with scraps. Lay the rubber sheet from 4 in under the upper panels, down the ramp and 4 in onto the hatch. Leave it loose over the hinge, and put no screws through it there.',
          'Put foam weatherstrip on top of the frame. The edge boards of the hatch hang down outside it, like the lid of a shoebox, so rain drips onto the roof and not into the coop.',
          'Spray the closed hatch with a hose and look inside before any hens move in.',
        ]
      : [];
  return [
    ...under,
    'Set the foam strips that match the underside of the panels in butyl tape, about 1 in up from the low edge.',
    `Lay the panels so they hang 1-3/8 in past the fascia board, starting at the end away from the usual wind.${
      steep ? '' : ' Run butyl tape between them where they lap.'
    }`,
    'Cover the sloping ends with side trim, over the panels on butyl tape and down over the boards. Put a gasketed screw about every 12 in.',
    `Set the other foam strips in butyl tape on top of the panels, and screw the ${
      gable ? 'ridge cap' : 'high-edge cap'
    } down over them${gable ? '' : ', so it covers the front of the high board'}.`,
    'Keep bare metal roofing off pressure-treated wood, which can corrode it.',
    ...hatch,
    lids,
  ];
}
