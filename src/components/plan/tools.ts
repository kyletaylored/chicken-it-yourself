import type { Design } from '../../engine';

export function toolsFor({ roof, floor }: Design): string[] {
  return [
    'Tape measure, pencil and marker',
    'Speed square and framing square',
    '4 ft level and a string line',
    'Circular saw, with a straight board to guide long cuts',
    'Miter saw (optional, but faster for the lumber)',
    'Jigsaw, for the door and window openings',
    'Two drill/drivers, or one with quick-change bits',
    'Clamps',
    roof === 'shingle'
      ? 'Hammer and utility knife, for the shingles'
      : 'Tin snips or a fine-tooth blade rated for your roof panels',
    'Tin snips, for the hardware cloth and metal trim',
    ...(floor === 'vinyl' ? ['Utility knife and notched trowel, for the vinyl'] : []),
    'Caulk gun',
    'Brushes or a roller',
    'Shovel, for leveling the pavers',
    'Step ladder',
  ];
}

export const SAFETY = [
  'Safety glasses and hearing protection, every time a saw runs',
  'Cut-resistant gloves for hardware cloth and metal roofing',
  'Dust mask when cutting, above all with pressure-treated wood. Never burn the scraps',
  'A second person to lift the walls and roof panels',
];
