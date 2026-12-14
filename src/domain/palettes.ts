import type { FinishSelection, MaterialRole, ScrewCatalogItem } from './types';

export interface SwatchOption {
  id: string;
  name: string;
  code: string;
  hex: string;
}

export const PAINT_SWATCHES: SwatchOption[] = [
  { id: 'storm-cloud', name: 'Storm Cloud', code: 'SW 6249', hex: '#4f6272' },
  { id: 'naval', name: 'Naval', code: 'SW 6244', hex: '#2f3d4c' },
  { id: 'evergreen-fog', name: 'Evergreen Fog', code: 'SW 9130', hex: '#8b9589' },
  { id: 'alabaster', name: 'Alabaster', code: 'SW 7008', hex: '#edeae0' },
  { id: 'iron-ore', name: 'Iron Ore', code: 'SW 7069', hex: '#434341' },
  { id: 'raw-birch', name: 'Unfinished Birch', code: 'RAW', hex: '#dfc59b' },
];

export const WOOD_SWATCHES: SwatchOption[] = [
  { id: 'walnut', name: 'Walnut Butcher Block', code: 'WAL', hex: '#6e472b' },
  { id: 'white-oak', name: 'White Oak', code: 'OAK', hex: '#c29b6c' },
  { id: 'maple', name: 'Natural Maple', code: 'MPL', hex: '#dfc196' },
  { id: 'smoked-ash', name: 'Smoked Ash', code: 'ASH', hex: '#4e3f36' },
];

export const HARDWARE_SWATCHES: SwatchOption[] = [
  { id: 'matte-black', name: 'Matte Black', code: 'BLK', hex: '#222428' },
  { id: 'brushed-brass', name: 'Brushed Brass', code: 'BRS', hex: '#c6a252' },
  { id: 'satin-nickel', name: 'Satin Nickel', code: 'NCK', hex: '#aeb4bc' },
];

export const DEFAULT_FINISH: FinishSelection = {
  paintId: 'storm-cloud',
  woodId: 'walnut',
  hardwareId: 'matte-black',
  paintHex: '#4f6272',
  woodHex: '#6e472b',
  hardwareHex: '#222428',
};

export const SCREW_CATALOG: ScrewCatalogItem[] = [
  {
    id: 'grk-r4-3',
    label: 'GRK R4 #9 × 3" Star-Drive',
    shortLabel: '3" GRK T25',
    drive: 'T25',
    lengthIn: 3.0,
    gauge: '#9',
    color: '#f59e0b',
  },
  {
    id: 'grk-cab-2.5',
    label: 'GRK Cabinet #8 × 2½" Star-Drive',
    shortLabel: '2½" GRK T15',
    drive: 'T15',
    lengthIn: 2.5,
    gauge: '#8',
    color: '#38bdf8',
  },
  {
    id: 'grk-trim-2',
    label: 'GRK Trim/Finish #8 × 2" Star-Drive',
    shortLabel: '2" GRK T10',
    drive: 'T10',
    lengthIn: 2.0,
    gauge: '#8',
    color: '#a78bfa',
  },
  {
    id: 'grk-pan-1.25',
    label: 'GRK Pan/Cabinet #8 × 1¼" Star-Drive',
    shortLabel: '1¼" GRK T15',
    drive: 'T15',
    lengthIn: 1.25,
    gauge: '#8',
    color: '#34d399',
  },
];

export function getScrewById(id: string): ScrewCatalogItem {
  return SCREW_CATALOG.find((s) => s.id === id) ?? SCREW_CATALOG[0];
}

export function resolvePartHex(
  role: MaterialRole,
  finish: FinishSelection,
  mode: 'solid' | 'xray' | 'material',
  colorHex?: string,
): string {
  if (mode === 'material') {
    const map: Record<MaterialRole, string> = {
      paint: '#60a5fa',
      trim: '#c084fc',
      wood: '#b45309',
      framing: '#f59e0b',
      plywood_raw: '#eab308',
      back_panel: '#2dd4bf',
      hardware: '#f43f5e',
      stud: '#94a3b8',
      water: '#0ea5e9',
      concrete: '#cbd5e1',
      stone: '#d6b482',
      turf: '#22c55e',
      foliage: '#15803d',
      mulch: '#78350f',
      gravel: '#d6c3a3',
      roof: '#334155',
      glass: '#7dd3fc',
      light_fixture: '#facc15',
    };
    return map[role];
  }

  if (colorHex) {
    return colorHex;
  }

  const paint =
    finish.paintHex ||
    PAINT_SWATCHES.find((s) => s.id === finish.paintId)?.hex ||
    '#4f6272';
  const wood =
    finish.woodHex ||
    WOOD_SWATCHES.find((s) => s.id === finish.woodId)?.hex ||
    '#6e472b';
  const hardware =
    finish.hardwareHex ||
    HARDWARE_SWATCHES.find((s) => s.id === finish.hardwareId)?.hex ||
    '#222428';

  switch (role) {
    case 'paint':
      return paint;
    case 'trim':
      return paint;
    case 'back_panel':
      return paint;
    case 'wood':
      return wood;
    case 'hardware':
      return hardware;
    case 'framing':
      return '#d9b382';
    case 'plywood_raw':
      return '#e0c69c';
    case 'stud':
      return '#c6a57a';
    case 'water':
      return '#18a4d4';
    case 'concrete':
      return '#d8d5ce';
    case 'stone':
      return '#cbb289';
    case 'turf':
      return '#3f7d20';
    case 'foliage':
      return '#2e5e32';
    case 'mulch':
      return '#4a2e1b';
    case 'gravel':
      return '#c8b696';
    case 'roof':
      return '#2a2d34';
    case 'glass':
      return '#7aa4c2';
    case 'light_fixture':
      return '#fde68a';
  }
}
