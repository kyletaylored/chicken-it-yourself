import type { Layout } from '../../engine';

/**
 * The layers that keep rain out, in the order they go on (PRD section 6.5). Each one laps over the
 * one below it on the slope.
 */
export function rainSteps({ design }: Layout): string[] {
  const { roof, roofShape, model } = design;
  const gable = roofShape !== 'slant';
  const bent = roofShape === 'gambrel';
  const lowEdges = gable ? 'both low edges' : 'the low edge';
  const lids =
    'Screw the rubber strip to the nest hinge board so it lies over the joint and the lid.';

  const under = [
    `Run the plywood out to the face of the fascia boards. Nail drip edge along ${lowEdges}, on the bare plywood and down over the board.`,
    'Roll underlayment over that drip edge, starting at the bottom. Lap each sheet at least 2 in over the one below.',
  ];

  if (roof === 'shingle')
    return [
      ...under,
      'Nail drip edge up the sloping ends, this time on top of the underlayment. Lap every joint at least 2 in, with the upper piece on top.',
      'Lay starter strip along the low edges and up the sloping ends, then the shingles. Let them hang 1/2 in past the boards on those sides, and never less than 1/4 in past the drip edge.',
      ...(bent
        ? [
            'Shingle the lower slopes first. Nail the bend trim over their top edge and up under the underlayment above, then start the upper slopes on it with another row of starter strip.',
          ]
        : []),
      gable
        ? 'Fold cap shingles over the ridge, starting at the end away from the usual wind.'
        : 'Trim the last row level with the front of the high board. Lay the high-edge cap on top of the shingles and down over the board, never under them. Lap and seal its joints.',
      lids,
    ];
  // Under the side trim, ridge cap and nest lid, but before the hatch goes on.
  const hatch =
    model === 'aframe'
      ? [
          'Lay foam weatherstrip on the stops and crosspieces around the hatch opening. The hatch closes on it, level with the roof.',
          "Lap the hatch's panels about 2 in over the ones beside them, with no butyl tape there, so the hatch can lift.",
          "Cut a 10 in strip from the rubber sheet. Tuck it 4 in under the panels above the hatch and lay the rest over the hinges, on top of the hatch's own panels. Set foam strips under it to fill the ribs, and put no screws through the part that lies on the hatch.",
          'Spray the closed hatch with a hose and look inside before any hens move in.',
        ]
      : [];
  return [
    ...under,
    'Set the foam strips that match the underside of the panels in butyl tape, about 1 in up from the low edge.',
    'Lay the panels so they hang 1-3/8 in past the fascia board, starting at the end away from the usual wind.',
    ...(bent
      ? [
          'Do the lower slopes first. Set foam strips in butyl tape on top of their panels, and screw the bend trim down over them, with its upper leg under the underlayment above. Then lay the upper panels over the trim, on foam strips and butyl tape.',
        ]
      : []),
    'Cover the sloping ends with side trim, over the panels on butyl tape and down over the boards. Put a gasketed screw about every 12 in.',
    `Set the other foam strips in butyl tape on top of the panels, and screw the ${
      gable ? 'ridge cap' : 'high-edge cap'
    } down over them${gable ? '' : ', so it covers the front of the high board'}.`,
    'Keep bare metal roofing off pressure-treated wood, which can corrode it.',
    ...hatch,
    lids,
  ];
}
