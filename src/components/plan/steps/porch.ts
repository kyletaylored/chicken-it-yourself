import { formatInches, type Layout } from '../../../engine';
import { bounds } from '../../../engine/geometry';
import { garden } from './garden';
import { isIn, marks, type Draft } from './shared';

/** Goes together like Garden cottage, with a porch to stand before the roof goes on. */
export function porch(layout: Layout): Draft[] {
  const { parts } = layout;
  const inches = formatInches;
  const low = (name: string) => bounds(parts.find((p) => p.name === name)!.shape).min;
  const post = parts.find((p) => p.name === 'Porch post')!;
  const tall = bounds(post.shape).max[2];
  const over = -parts
    .filter((p) => p.name === 'Ridge board')
    .reduce((y, p) => Math.min(y, bounds(p.shape).min[1]), 0);
  const between =
    low('Door stud')[2] -
    bounds(parts.find((p) => p.name === 'Front siding, middle')!.shape).min[2];

  /** Changes lines of a step, and fails loudly if one is no longer there. */
  const change = (draft: Draft, changes: readonly (readonly [string, string | string[]])[]) => {
    const how = [...draft.how];
    for (const [starts, to] of changes) {
      const at = how.findIndex((line) => line.startsWith(starts));
      if (at < 0) throw new Error(`No line starts with "${starts}"`);
      how.splice(at, 1, ...[to].flat());
    }
    return { ...draft, how };
  };

  const stand: Draft = {
    id: 'porch',
    title: 'Build the porch',
    adds: isIn('porch'),
    from: [0.6, -1, 0.45],
    needs: [
      'A helper',
      'level',
      'string line',
      'clamps',
      'speed square',
      '3 in screws',
      '6 in structural screws',
    ],
    how: [
      'Set six pavers in front of the coop, two rows of three, level with the ones under it. Lay the three sleepers on them, running front to back.',
      `Stand the four posts beside the outer sleepers, two at the front and two against the coop. Each is ${inches(tall)} tall, so its top is one beam's depth below the top of the side walls. Brace them plumb.`,
      'Lay the front beam across the front posts and a side beam from it back to the coop. Drive two 6 in structural screws down through each beam into every post, and through the front beam into each side one.',
      'Cut both ends of the six braces at 45°. Screw one across each corner where a post meets a beam.',
      'Stand the ridge post on the middle of the front beam. Screw it from both sides at an angle, and hold it plumb with a scrap board until the ridge is on.',
      'Lay the floor boards across the sleepers between the posts, with 3/8 in gaps. Two screws go in at every sleeper.',
      'Put in two ground anchors, one beside each front post, and strap them on. Wind gets under a porch roof.',
    ],
    check: 'The beams are level with the top plates of the side walls, and every post is plumb.',
  };

  return garden(layout).flatMap((draft) => {
    switch (draft.id) {
      case 'cut':
        return [
          change(draft, [
            [
              'Cut the tops of the door studs',
              `Cut the tops of the gable studs at 37°, so they fit under the rafters.`,
            ],
          ]),
        ];
      case 'end-walls':
        return [
          change(draft, [
            [
              'For the front,',
              `For the front, put a stud at each end. The door studs start ${marks(parts, 0, 'Door stud', 'wall-front')} from the left edge of the floor. A jack goes inside each one, with the doubled header on the jacks. The top plate runs right across, and the bottom plate stops at the doorway. Put the two gable studs and the ridge post on the top plate.`,
            ],
            [
              'Before the front siding',
              "Before the front siding goes on, cut the door out of the middle sheet in one careful piece, 3/4 in bigger than the doorway on the sides and top. Its edges will sit over the framing, so you can't cut it later.",
            ],
            [
              'Lay the three sheets',
              [
                `Lay the three lower sheets on each wall. They stop level with the top plate, stick out 3-1/2 in past the frame on both sides and hang ${inches(between - 1.5)} below it.`,
                'Lay a length of Z-flashing along their top edge, then the three peak pieces above it. Leave 1/8 in between them and the bend, so water runs out over the lower sheets. The notch at the peak fits around the top of the ridge post.',
              ],
            ],
          ]),
        ];
      case 'run':
        return [
          {
            ...change(draft, [
              [
                'Put in the other',
                `Put in the other ground anchors along the run, the last two at the far corners, and strap them to the frame.`,
              ],
            ]),
          },
        ];
      case 'roof-frame':
        return [
          stand,
          change(draft, [
            [
              'Set the ridge board',
              `Set the ridge boards in the notches and on the ridge posts, with ${inches(over)} reaching past the front wall. Their lengths meet over posts. Screw them to every post.`,
            ],
            [
              'Put up the rafters',
              'Put up the rafters in pairs, one on each side: on the porch beam first, then every 24 in. The pair at the front wall sits over its end stud. Each notch sits on the plate or beam with its heel outside it.',
            ],
            [
              'Close each gap',
              'Close each gap between the rafters, above the top plates, with hardware cloth, except over the porch. This is where the coop breathes, so leave it open to the air.',
            ],
          ]),
        ];
      case 'trim':
        return [
          change(draft, [
            [
              'Fit the skirt boards',
              'Fit the skirt boards between them, the band board over each joint below the peak, then the boards around the door.',
            ],
          ]),
        ];
      default:
        return [draft];
    }
  });
}
