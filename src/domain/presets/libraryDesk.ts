import type { Assembly, PhaseInfo, ProjectPlan } from '../types';
import {
  LIBRARY_DESK_SHOPPING,
  LIBRARY_DESK_TOOLS,
} from './libraryDeskChecklist';
import { buildLowerParts } from './libraryDeskLower';
import { buildUpperParts } from './libraryDeskUpper';

const PHASES: PhaseInfo[] = [
  {
    number: 1,
    title: 'Wall Studs, 2×6 Bases & Rear Ledger',
    summary:
      'Locate studs, build two 30"×13" 2×6 bases with 5 5/8" baseboard plinths, level on carpet, and mount the 120" rear wall ledger.',
  },
  {
    number: 2,
    title: 'Lower Cabinets, 60" Apron & Walnut Desk',
    summary:
      'Anchor both 30"×24"×12" Hampton Bay cabinets, add 60" front apron, painted outer tops, and 60" seamless walnut desk (+2" jut-out + hinged cable flap).',
  },
  {
    number: 3,
    title: '4 Upper Bookcases & 60" Bridge',
    summary:
      'Assemble two 96" outer bookcases, mount desk alcove 1/4" back, laminate double-thick 60" bridge beam, and lift two 48" upper center boxes.',
  },
  {
    number: 4,
    title: 'Face Frames, Fillers & 1×12 Header',
    summary:
      'Attach 1×2 vertical face frames, 58.5" bridge stiffener, 4" outer fillers, ceiling cleat, and 1×12 flat Craftsman header.',
  },
  {
    number: 5,
    title: 'Fill, Caulk, Paint & Hardware',
    summary:
      'Wood-fill trim screws, caulk seams, prime + 2 coats Sherwin-Williams Storm Cloud (SW 6249), and install 4 matte black pulls.',
  },
];

const ASSEMBLIES: Assembly[] = [
  {
    id: 'wall-framing',
    name: 'Back Wall Studs',
    phase: 1,
    category: 'framing',
    description: 'Existing 2×4 wall studs at 16" OC behind drywall.',
    popOutOffset: [0, 0, -6],
  },
  {
    id: 'base-left',
    name: 'Left 2×6 Base & Plinth',
    phase: 1,
    category: 'base',
    description: '30"×13" 2×6 box with 5 5/8" baseboard plinth and return.',
    popOutOffset: [-4, 0, 14],
  },
  {
    id: 'base-right',
    name: 'Right 2×6 Base & Plinth',
    phase: 1,
    category: 'base',
    description: '30"×13" 2×6 box with 5 5/8" baseboard plinth and return.',
    popOutOffset: [4, 0, 14],
  },
  {
    id: 'rear-ledger',
    name: '120" Rear Wall Ledger',
    phase: 1,
    category: 'framing',
    description: '2×4 + 1×4 stacked ledger projecting 2.50" from drywall.',
    popOutOffset: [0, 0, 10],
  },
  {
    id: 'cab-left',
    name: 'Left Lower Cabinet & Top',
    phase: 2,
    category: 'cabinet',
    description:
      'Hampton Bay 30"×24"×12" Shaker cabinet, painted birch top, 1×2 lip & 3.25" filler.',
    popOutOffset: [-4, 0, 18],
  },
  {
    id: 'cab-right',
    name: 'Right Lower Cabinet & Top',
    phase: 2,
    category: 'cabinet',
    description:
      'Hampton Bay 30"×24"×12" Shaker cabinet, painted birch top, 1×2 lip & 3.25" filler.',
    popOutOffset: [4, 0, 18],
  },
  {
    id: 'walnut-desk',
    name: '60" Walnut Desk & Cable Flap',
    phase: 2,
    category: 'desk',
    description:
      'Seamless 60"×14" walnut desktop (+2" jut-out), 3.25" hinged rear flap, piano hinge & apron.',
    popOutOffset: [0, 3, 20],
  },
  {
    id: 'bookcase-left',
    name: 'Left 96" Outer Bookcase',
    phase: 3,
    category: 'bookcase',
    description:
      '30"×96"×11" 3/4" birch bookcase with 6 uniform 15.25" shelves and 1/4" back.',
    popOutOffset: [-5, 0, 16],
  },
  {
    id: 'bookcase-right',
    name: 'Right 96" Outer Bookcase',
    phase: 3,
    category: 'bookcase',
    description:
      '30"×96"×11" 3/4" birch bookcase with 6 uniform 15.25" shelves and 1/4" back.',
    popOutOffset: [5, 0, 16],
  },
  {
    id: 'center-bridge',
    name: '60" Bridge & Upper Center Boxes',
    phase: 3,
    category: 'bookcase',
    description:
      'Double-thick 1.50" bridge beam, two 30"×48" center bookcases & 60" alcove back.',
    popOutOffset: [0, 3, 18],
  },
  {
    id: 'trim-header',
    name: 'Face Frames & 1×12 Header',
    phase: 4,
    category: 'trim',
    description:
      '1×2 vertical face frames, 4" outer fillers, ceiling cleat & 1×12 Craftsman header.',
    popOutOffset: [0, 4, 16],
  },
];

export function createLibraryDeskPlan(): ProjectPlan {
  const lower = buildLowerParts();
  const upper = buildUpperParts();

  return {
    id: 'builtin-library-desk',
    title: 'Built-In Library Desk',
    subtitle:
      '126.50" W × 139.00" H · Storm Cloud (SW 6249) + 60" Seamless Walnut Desk (+2" Jut-Out)',
    widthIn: 126.5,
    heightIn: 139.0,
    maxDepthIn: 17.75,
    phases: PHASES,
    assemblies: ASSEMBLIES,
    parts: [...lower.parts, ...upper.parts],
    fasteners: [...lower.fasteners, ...upper.fasteners],
    shoppingList: LIBRARY_DESK_SHOPPING.map((s) => ({ ...s })),
    toolsRequired: LIBRARY_DESK_TOOLS.map((t) => ({ ...t })),
    room: {
      widthIn: 126.5, // exact wall-to-wall office width
      depthIn: 180, // 15 ft
      heightIn: 139, // 11' 7"
      showRoom: true,
      rightDoorWidthIn: 30,
      rightDoorDistanceFromBackIn: 17.0, // 1.25" clear of 15.75" outer bay!
      rightDoorDouble: true,
      showDoorSwing: true,
      floorStyle: 'carpet',
      floorColorHex: '#cbbca8',
      frontWindow: {
        enabled: true,
        widthIn: 60,
        heightIn: 68,
        sillHeightIn: 28,
        shadeClosed: 0.45,
      },
      walls: {
        back: { style: 'drywall', colorHex: '#e8e2d6' },
        left: { style: 'drywall', colorHex: '#e8e2d6' },
        right: { style: 'drywall', colorHex: '#e8e2d6' },
        front: { style: 'drywall', colorHex: '#e8e2d6' },
      },
    },
  };
}
