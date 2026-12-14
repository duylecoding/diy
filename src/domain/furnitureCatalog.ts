import type { FurnitureItem, FurnitureKind, Vec3 } from './types';

export interface FurnitureTemplate {
  kind: FurnitureKind;
  name: string;
  size: Vec3;
  defaultColor: string;
}

export const FURNITURE_CATALOG: FurnitureTemplate[] = [
  {
    kind: 'chair',
    name: 'Desk Chair',
    size: [24, 38, 24],
    defaultColor: '#3f454d',
  },
  {
    kind: 'chaise-lounger',
    name: 'Tufted Lounger',
    size: [56, 30, 38],
    defaultColor: '#ddd3c5',
  },
  {
    kind: 'ottoman-bench',
    name: 'Leather Bench',
    size: [48, 18, 18],
    defaultColor: '#8f5d38',
  },
  {
    kind: 'floor-lamp',
    name: 'Arc Floor Lamp',
    size: [18, 68, 26],
    defaultColor: '#c99352',
  },
  {
    kind: 'display-cabinet',
    name: 'Glass Cabinet',
    size: [32, 74, 15],
    defaultColor: '#8e8a83',
  },
  {
    kind: 'queen-bed',
    name: 'Queen Bed',
    size: [60, 26, 80],
    defaultColor: '#94a3b8',
  },
  {
    kind: 'king-bed',
    name: 'King Bed',
    size: [76, 26, 80],
    defaultColor: '#94a3b8',
  },
  {
    kind: 'sofa',
    name: '3-Seat Sofa',
    size: [84, 32, 36],
    defaultColor: '#7c8a99',
  },
  {
    kind: 'armchair',
    name: 'Accent Chair',
    size: [32, 34, 34],
    defaultColor: '#8d7b68',
  },
  {
    kind: 'coffee-table',
    name: 'Coffee Table',
    size: [48, 18, 24],
    defaultColor: '#8b5e3c',
  },
  {
    kind: 'rug',
    name: 'Area Rug (8×5 ft)',
    size: [96, 0.5, 60],
    defaultColor: '#475569',
  },
  {
    kind: 'side-table',
    name: 'Side Table',
    size: [20, 24, 20],
    defaultColor: '#9a7b56',
  },
  {
    kind: 'pool-lounger',
    name: 'Pool Lounge Chair',
    size: [28, 30, 76],
    defaultColor: '#f1f5f9',
  },
  {
    kind: 'patio-dining-set',
    name: 'Patio Dining Set',
    size: [72, 30, 44],
    defaultColor: '#374151',
  },
  {
    kind: 'planter-pot',
    name: 'Deck Agave Pot',
    size: [20, 40, 20],
    defaultColor: '#f8fafc',
  },
  {
    kind: 'fire-pit',
    name: 'Stone Fire Pit',
    size: [44, 18, 44],
    defaultColor: '#94a3b8',
  },
];

let nextFurnitureSeq = 1;

export function createFurnitureItem(
  kind: FurnitureKind,
  roomWidthIn: number,
  roomDepthIn: number,
): FurnitureItem {
  const tpl =
    FURNITURE_CATALOG.find((t) => t.kind === kind) ?? FURNITURE_CATALOG[0];
  const seq = nextFurnitureSeq++;

  // Place desk chair right in front of the desk; other furniture centered in open floor
  const isChair = kind === 'chair';
  const xIn = Number((roomWidthIn / 2).toFixed(1));
  const zIn = isChair
    ? 36
    : Number(Math.min(roomDepthIn - tpl.size[2] / 2 - 8, Math.max(54, roomDepthIn * 0.55)).toFixed(1));

  return {
    id: `furn-${kind}-${Date.now()}-${seq}`,
    kind: tpl.kind,
    name: tpl.name,
    xIn,
    zIn,
    size: [...tpl.size],
    rotationDeg: isChair ? 180 : 0,
    colorHex: tpl.defaultColor,
  };
}
