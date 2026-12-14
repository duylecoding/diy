import { createFurnitureItem } from '../furnitureCatalog';
import type { Assembly, FurnitureItem, PhaseInfo, ProjectPlan } from '../types';
import {
  BACKYARD_POOL_SHOPPING,
  BACKYARD_POOL_TOOLS,
} from './backyardPoolChecklist';
import { buildBackyardLandscape } from './backyardPoolLandscape';
import { buildBackyardStructures } from './backyardPoolStructures';

const PHASES: PhaseInfo[] = [
  {
    number: 1,
    title: 'Before Excavation (811 & Irrigation Cut/Cap)',
    summary:
      'Call Texas 811 for 12.5\' & 22.5\' P.U.E., cut & cap irrigation after Valves 2 & 9, protect backflow, and prep existing site.',
  },
  {
    number: 2,
    title: 'Pool Build, Waterfall, Deck & PVC Sleeves',
    summary:
      'Build 16\'×60\' saltwater pool, 5\'-6" sheer-descent waterfall, broom-finish concrete deck + 13\'×13\'-4" pergola pad, relocate valves 11–14, and drop 2 PVC sleeves.',
  },
  {
    number: 3,
    title: 'Pergola, Irrigation Rebuild, Trees, Beds & TifTuf Sod',
    summary:
      'Install pergola & fence, rebuild irrigation + 12V lighting wire, plant 10× 30-gal Taylor Junipers, install mow strip + native beds, and lay ~5 pallets TifTuf Bermuda.',
  },
  {
    number: 4,
    title: 'First 30 Days Aftercare (Variance & First Mow)',
    summary:
      'Water daily for 2 weeks under local watering variance, apply starter fertilizer at weeks 2–3 once roots anchor, and first mow at 1.5"–2".',
  },
];

const ASSEMBLIES: Assembly[] = [
  {
    id: 'existing-house',
    name: 'Existing House & Covered Patio',
    phase: 1,
    category: 'house',
    description:
      'Stone/brick rear elevation, hipped charcoal roof, covered back patio, wrought-iron railing & wood steps.',
    popOutOffset: [0, 0, -24],
  },
  {
    id: 'site-walls',
    name: 'Tan Retaining Wall & Privacy Fences',
    phase: 1,
    category: 'hardscape',
    description:
      'Right-side tan limestone retaining wall (5\'–14.3\' setback, 12.5\' P.U.E.) and dark charcoal perimeter fences.',
    popOutOffset: [-12, 0, 0],
  },
  {
    id: 'concrete-deck',
    name: 'Broom-Finish Concrete Deck & Pergola Pad',
    phase: 2,
    category: 'hardscape',
    description:
      '515 sq ft new broom-finish concrete: 4\' walkway, sun-lounger patio & 13\'×13\'-4" pergola pad (with 2 PVC sleeves underneath).',
    popOutOffset: [0, 6, 0],
  },
  {
    id: 'saltwater-pool',
    name: '16\' × 60\' Saltwater Pool & Baja Shelf',
    phase: 2,
    category: 'pool',
    description:
      'Raised stucco outer wall, travertine coping, Baja tanning ledge with 2 bubblers, and auto-cover coffin box.',
    popOutOffset: [0, 8, 12],
  },
  {
    id: 'waterfall-feature',
    name: '5\'-6" Sheer-Descent Waterfall',
    phase: 2,
    category: 'pool',
    description:
      '66"-wide raised stucco sheer-descent waterfall feature on the retaining-wall end of the pool.',
    popOutOffset: [-12, 8, 0],
  },
  {
    id: 'pool-equipment',
    name: 'Pool Equipment Pad & Salt Generator',
    phase: 2,
    category: 'irrigation',
    description:
      'Inline chlorinator salt generator, variable pump & filter tucked by side of house with 3–4 ft service clearance.',
    popOutOffset: [-10, 6, 0],
  },
  {
    id: 'pergola-structure',
    name: '13\' × 13\'-4" Louvered Pergola',
    phase: 3,
    category: 'hardscape',
    description:
      'Dark charcoal freestanding pergola ("PERGOLA BY OWNER") anchored on the concrete pad before planting & sod.',
    popOutOffset: [8, 12, 0],
  },
  {
    id: 'taylor-junipers',
    name: '10 × 30-Gal Taylor Junipers (Privacy Screen)',
    phase: 3,
    category: 'landscape',
    description:
      '10 narrow pyramidal evergreens (5–6 ft O.C., 2.5–3 ft off stone wall) with Valve 10 drip rings.',
    popOutOffset: [-10, 8, 0],
  },
  {
    id: 'poolside-beds',
    name: 'Mow-Strip Beds & Zero-Shed Natives',
    phase: 3,
    category: 'landscape',
    description:
      'Concrete mow strip + dark mulch with 10× Brakelights Red Yucca & 6× Dwarf Yaupon Holly on Valve 14 drip.',
    popOutOffset: [0, 6, 14],
  },
  {
    id: 'pergola-gravel',
    name: 'Behind-Pergola Pea Gravel & Palmettos',
    phase: 3,
    category: 'landscape',
    description:
      'Tan pea/river gravel border along fence with 5× thornless TX native Dwarf Palmettos.',
    popOutOffset: [12, 6, 0],
  },
  {
    id: 'landscape-lighting',
    name: '12V Pool-Wall Bollard Lighting',
    phase: 3,
    category: 'lighting',
    description:
      '9 matte-black low-voltage bollards along the outer raised pool-wall bed fed through PVC sleeve.',
    popOutOffset: [0, 10, 16],
  },
];

export function createBackyardFurniture(
  roomW: number,
  roomD: number,
): FurnitureItem[] {
  const lounger1 = createFurnitureItem('pool-lounger', roomW, roomD);
  lounger1.name = 'Pool Lounger #1';
  lounger1.xIn = 574;
  lounger1.zIn = 304;
  lounger1.rotationDeg = 0;

  const lounger2 = createFurnitureItem('pool-lounger', roomW, roomD);
  lounger2.name = 'Pool Lounger #2';
  lounger2.xIn = 616;
  lounger2.zIn = 304;
  lounger2.rotationDeg = 0;

  const pot1 = createFurnitureItem('planter-pot', roomW, roomD);
  pot1.name = "Whale's Tongue Agave Pot (L)";
  pot1.xIn = 536;
  pot1.zIn = 266;

  const pot2 = createFurnitureItem('planter-pot', roomW, roomD);
  pot2.name = "Whale's Tongue Agave Pot (R)";
  pot2.xIn = 652;
  pot2.zIn = 266;

  const dining = createFurnitureItem('patio-dining-set', roomW, roomD);
  dining.name = 'Pergola Dining Table & Chairs';
  dining.xIn = 746;
  dining.zIn = 288;
  dining.rotationDeg = 0;

  return [lounger1, lounger2, pot1, pot2, dining];
}

export function createBackyardPoolPlan(): ProjectPlan {
  const structures = buildBackyardStructures();
  const landscape = buildBackyardLandscape();

  return {
    id: 'backyard-pool-restoration',
    title: 'Backyard Pool & Restoration',
    subtitle:
      '16\'×60\' Saltwater Pool, Waterfall, Pergola, 10 Taylor Junipers & TifTuf Turf',
    widthIn: 960, // 80 ft backyard width
    heightIn: 224, // ~18.7 ft house roof ridge
    maxDepthIn: 740, // ~61.7 ft from house rear to front lawn edge
    phases: PHASES,
    assemblies: ASSEMBLIES,
    parts: [...structures, ...landscape],
    fasteners: [],
    shoppingList: BACKYARD_POOL_SHOPPING.map((s) => ({ ...s })),
    toolsRequired: BACKYARD_POOL_TOOLS.map((t) => ({ ...t })),
    room: {
      environment: 'outdoor',
      widthIn: 960, // 80 ft lot width
      depthIn: 768, // 64 ft lot depth
      heightIn: 260,
      showRoom: true,
      rightDoorWidthIn: 36,
      rightDoorDistanceFromBackIn: 120,
      rightDoorDouble: false,
      showDoorSwing: false,
      floorStyle: 'turf',
      floorColorHex: '#467a26',
      frontWindow: {
        enabled: false,
        widthIn: 60,
        heightIn: 68,
        sillHeightIn: 28,
        shadeClosed: 0,
      },
      walls: {
        back: { style: 'transparent', colorHex: '#e8e2d6' },
        left: { style: 'transparent', colorHex: '#e8e2d6' },
        right: { style: 'transparent', colorHex: '#e8e2d6' },
        front: { style: 'transparent', colorHex: '#e8e2d6' },
      },
    },
  };
}
