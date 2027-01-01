import { formatInches, type Layout } from '../../../engine';
import { bounds } from '../../../engine/geometry';
import { walkInSteps } from './garden';
import { insideBolts, change, flatRafter, marks, type Draft } from './shared';

/** Goes together like the Garden cottage, with two doors, and a roof that bends over two beams. */
export function barn(layout: Layout): Draft[] {
  const { parts, design } = layout;
  const inches = formatInches;
  const run = design.run.kind !== 'none';
  const both = design.nestBanks > 1;
  const notch = flatRafter(parts).notches[0]!;
  const low = (name: string) => bounds(parts.find((p) => p.name === name)!.shape).min;
  const hangs = low('Front bottom plate')[2] - low('Front siding')[2];

  const cut: Draft = {
    id: 'cut',
    title: 'Cut and label the pieces',
    needs: ['Saw', 'speed square', 'marker', 'brush'],
    how: [
      'Cut the framing first and write each label on its piece. Cut trim last, and check it against the coop before you do.',
      'Make one top rafter and one side rafter, and use them as patterns for the rest.',
      'Cut both ends of the top rafter at 30°, side by side like a slash. At the low end, cut the bottom corner off level so that it sits 1-1/2 in on the beam.',
      `Cut the side rafter at 60° at the top, a long cut along the board, and square at the bottom. For the notch, measure along the lower edge from the top and mark ${inches(notch.from)} and ${inches(notch.to)}. Cut ${inches(notch.level)} level from the first mark and ${inches(notch.plumb)} plumb from the second.`,
      'The fly rafters are the same, but the side ones have no notch.',
      'Cut the tops of the door studs and gable studs at 30°, so they fit under the top rafters.',
      'Stain or paint the trim boards on every side while they lie flat.',
    ],
    check:
      'Stand one top and one side rafter against scraps of 2x6. They meet over the lower one with no gap.',
  };

  const steps = walkInSteps(layout).map((draft): Draft => {
    switch (draft.id) {
      case 'side-walls':
        return both
          ? change(draft, [
              ['Lay each wall', 'Lay each wall out flat. The two are mirror images.'],
              [
                'On the right wall',
                `The studs start ${marks(parts, 1, 'Side stud', 'wall-right')} from the front. The nest box opening sits in the wide gap: a jack beside each middle stud, the doubled header on the jacks, the sill between them, and the short stud on top.`,
              ],
            ])
          : draft;
      case 'end-walls':
        return {
          ...change(draft, [
            [
              'For the front,',
              [
                `For the front, put a stud at each end. The door studs start ${marks(parts, 0, 'Door stud', 'wall-front')} from the left edge of the floor. A jack goes inside each one, with the doubled header on the jacks. The bottom plate and the doubled top plate stop at the doorway.`,
                'Stand a beam post on each top plate and the ridge post on the header. Screw the blocks between the door studs and the ridge post, where the siding will meet.',
              ],
            ],
            [
              'For the back,',
              `For the back, looking from the front, the studs start ${marks(parts, 0, 'End stud', 'wall-back')} from the left edge of the floor. Put the two beam posts right over the studs below them, then the two gable studs, on the top plate. Add the blocks above and below the chicken door.`,
            ],
            [
              'For the vent,',
              'For the vent, stand the two jacks on the top plate, right over the two studs beside the middle one. Put the doubled header on them, the ridge post on its middle, and the sill between them with the short stud under it. Add the blocks beside the ridge post.',
            ],
            [
              'Before the front siding',
              "Before the front siding goes on, cut a door out of each lower sheet in one careful piece, 3/4 in bigger than the doorway at the side and top. The edges will sit over the framing, so you can't cut them later.",
            ],
            [
              'Lay the three sheets',
              [
                `Lay the two lower sheets on each wall. They meet in the middle, stick out 3-1/2 in past the frame on both sides and hang ${inches(hangs)} below it. Their notches fit around the tops of the beam posts.`,
                'Lay a length of Z-flashing along their top edge, then the two peak pieces above it. Leave 1/8 in between them and the bend, so water runs out over the lower sheets.',
              ],
            ],
          ]),
          check: 'The top of every post is level with the bottom of the notch in the siding.',
        };
      case 'run':
        return change(draft, [
          [
            'Frame the end flat',
            'Frame the end flat. The two beam posts run from the bottom rail up past the top rails, and the ridge post stands on the rail over the gate. Stand it between the sides and screw it to them.',
          ],
          ...(parts.some((p) => p.name === 'Run ridge post')
            ? [
                [
                  'Stand the tall post',
                  'Stand the three tall posts on their pavers across the middle of the run. Brace them plumb until the beams are on.',
                ] as const,
              ]
            : []),
        ]);
      case 'roof-frame':
        return {
          ...change(draft, [
            [
              'Set the ridge board',
              `Set the two beams and the ridge board in the notches, on their posts, with ${inches(-low('Ridge board')[1])} reaching past the front wall.${
                run ? ' Their lengths meet over posts.' : ''
              } Screw them to every post.`,
            ],
            [
              'Put up the rafters',
              'Put up the top rafters in pairs, from the ridge to the beams, starting at the front wall and then every 24 in. Then put up a side rafter under each one, from the beam to the top plate, with its heel outside the plate.',
            ],
            [
              'Fasten every rafter',
              'Fasten every top rafter to its beam, and every side rafter to the plate, with a metal rafter tie. Put two 3 in screws through the upper end of each into the ridge or the beam.',
            ],
            [
              'There are no ceiling ties',
              'Nothing crosses the coop to hold the walls together. The posts hold up the ridge and both beams, so screw them in well.',
            ],
            [
              'Screw the fly rafters',
              'Screw the fly rafters to the ends of the ridge and the beams. They hang free until the next step.',
            ],
          ]),
          check: 'The ridge and both beams are straight and level from end to end.',
        };
      case 'roof-boards':
        return change(draft, [
          ['Screw the fascia', 'Screw the fascia boards to the low ends of the side rafters.'],
          [
            'Lay the plywood',
            'Lay the plywood on the lower slopes first, then on the upper ones, with its long side across the rafters. It covers the top edges of the fascia and rake boards. Each joint lands on a rafter.',
          ],
        ]);
      case 'roofing':
        return design.roof === 'metal'
          ? change(draft, [
              [
                'Cut each 10 ft panel',
                `Cut each 10 ft panel in three. ${both ? 'Each' : 'The'} nest box lid needs two short pieces as well.`,
              ],
            ])
          : draft;
      case 'trim':
        return change(draft, [
          [
            'Fit the skirt boards',
            'Fit the skirt boards between them, then the boards around the doors. Put the loft door boards in the middle of the front, with a band board over the joint on each side. One long band board covers the joint on the back.',
          ],
        ]);
      case 'nests':
        return both
          ? {
              ...draft,
              title: 'Build the two nest boxes',
              needs: [
                'Drill',
                'level',
                '3 in screws',
                '1-5/8 in screws',
                'four small hinges',
                'four toggle latches',
              ],
              how: ['Build one on each side wall, the same way.', ...draft.how],
            }
          : draft;
      case 'door':
        return {
          ...draft,
          how: [
            ...change(draft, [
              [
                'Screw the 2x3 frame',
                'Screw a 2x3 frame to the back of each piece you cut out of the front: a stile down each side and three rails between them. Leave 1 in of siding showing at the top, the bottom and the hinge side.',
              ],
              [
                'Glue and screw the 1x4s',
                'Glue and screw the 1x4s to their faces. Each long brace runs from the bottom hinge up to the middle of the doorway, and the short ones finish the X. Let the inner 1x4 of the left door stick out 1/2 in, so it covers the joint.',
              ],
              [
                'Set the door',
                'Set each door in its hole with an even gap. Screw the hinges through the 1x4s into the door, and through the trim into the stud.',
              ],
              ['Add both', 'Put two bolts across the joint and clip them.'],
            ]).how,
            insideBolts('the floor'),
          ],
          title: 'Hang the doors',
          needs: [
            'Drill',
            'clamps',
            '1-5/8 in screws',
            'six 6 in T-hinges',
            'four barrel bolts',
            'two spring clips',
          ],
          check: 'The right door closes first and the left one laps over it. Both swing freely.',
        };
      default:
        return draft;
    }
  });
  return [cut, ...steps];
}
