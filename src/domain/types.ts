export type Vec3 = [number, number, number];

export type MaterialRole =
  | 'paint'
  | 'wood'
  | 'framing'
  | 'plywood_raw'
  | 'hardware'
  | 'trim'
  | 'back_panel'
  | 'stud'
  | 'water'
  | 'concrete'
  | 'stone'
  | 'turf'
  | 'foliage'
  | 'mulch'
  | 'gravel'
  | 'roof'
  | 'glass'
  | 'light_fixture';

export type PartShape = 'box' | 'cylinder' | 'cone';

export type ProjectEnvironment = 'indoor' | 'outdoor';

export type ViewMode = 'solid' | 'xray' | 'material';

export type CameraPreset = 'iso' | 'front' | 'top' | 'side' | 'desk' | 'inside';

export type WallSide = 'back' | 'left' | 'right' | 'front';

export type WallStyle = 'drywall' | 'wood-slats' | 'board-batten' | 'transparent';

export type FloorStyle = 'carpet' | 'oak' | 'walnut' | 'grid' | 'turf' | 'concrete';

export interface WallFinish {
  style: WallStyle;
  colorHex: string;
}

export interface RoomWallsConfig {
  back: WallFinish;
  left: WallFinish;
  right: WallFinish;
  front: WallFinish;
}

export interface WindowConfig {
  enabled: boolean;
  widthIn: number;
  heightIn: number;
  sillHeightIn: number;
  /** 0 = fully open view, 1 = fully closed roller shade */
  shadeClosed: number;
}

export interface ScrewCatalogItem {
  id: string;
  label: string;
  shortLabel: string;
  drive: string;
  lengthIn: number;
  gauge: string;
  color: string;
}

export interface PhaseInfo {
  number: number;
  title: string;
  summary: string;
}

export interface Assembly {
  id: string;
  name: string;
  phase: number;
  category:
    | 'base'
    | 'cabinet'
    | 'desk'
    | 'bookcase'
    | 'trim'
    | 'framing'
    | 'house'
    | 'pool'
    | 'hardscape'
    | 'landscape'
    | 'irrigation'
    | 'lighting';
  description: string;
  popOutOffset: Vec3;
}

export interface PartBlock {
  id: string;
  name: string;
  assemblyId: string;
  phase: number;
  role: MaterialRole;
  materialLabel: string;
  /** Min corner [x, y, z] in inches from left wall, floor, and back drywall */
  position: Vec3;
  /** Dimensions [width, height, depth] in inches */
  size: Vec3;
  /** Local offset [dx, dy, dz] in inches when assembly is exploded */
  explodeOffset: Vec3;
  /** Optional primitive geometry shape (defaults to 'box') */
  shape?: PartShape;
  /** Optional custom hex color overriding the default role palette in solid mode */
  colorHex?: string;
  notes?: string;
}

export interface FastenerJoint {
  id: string;
  assemblyId: string;
  partId: string;
  phase: number;
  label: string;
  screwTypeId: string;
  count: number;
  lengthIn: number;
  /** Combined material depth behind screw head before poke-through risk */
  maxSafeDepthIn: number;
  /** Representative 3D anchor points in inches */
  positions: Vec3[];
  /** Unit-ish direction vector the screw drives into */
  direction: Vec3;
  notes?: string;
}

export interface RoomConfig {
  environment?: ProjectEnvironment;
  widthIn: number;
  depthIn: number;
  heightIn: number;
  showRoom: boolean;
  rightDoorWidthIn: number;
  rightDoorDistanceFromBackIn: number;
  rightDoorDouble: boolean;
  showDoorSwing: boolean;
  floorStyle: FloorStyle;
  floorColorHex: string;
  frontWindow: WindowConfig;
  walls: RoomWallsConfig;
}

export interface ShoppingItem {
  id: string;
  phase: number;
  aisle: string;
  name: string;
  qty: string;
  estCost: string;
  checked?: boolean;
}

export interface ToolItem {
  id: string;
  phases: number[];
  name: string;
  notes?: string;
  owned?: boolean;
}

export interface ProjectPlan {
  id: string;
  title: string;
  subtitle: string;
  widthIn: number;
  heightIn: number;
  maxDepthIn: number;
  phases: PhaseInfo[];
  assemblies: Assembly[];
  parts: PartBlock[];
  fasteners: FastenerJoint[];
  shoppingList: ShoppingItem[];
  toolsRequired: ToolItem[];
  room: RoomConfig;
  sourceMarkdown?: string;
}

export interface FinishSelection {
  paintId: string;
  woodId: string;
  hardwareId: string;
  paintHex: string;
  woodHex: string;
  hardwareHex: string;
}

export type FurnitureKind =
  | 'chair'
  | 'chaise-lounger'
  | 'ottoman-bench'
  | 'floor-lamp'
  | 'display-cabinet'
  | 'queen-bed'
  | 'king-bed'
  | 'sofa'
  | 'armchair'
  | 'coffee-table'
  | 'rug'
  | 'side-table'
  | 'pool-lounger'
  | 'patio-dining-set'
  | 'planter-pot'
  | 'fire-pit';

export interface FurnitureItem {
  id: string;
  kind: FurnitureKind;
  name: string;
  /** Center X (from left wall) and Center Z (from back wall) in inches */
  xIn: number;
  zIn: number;
  /** Dimensions [width, height, depth] in inches */
  size: Vec3;
  rotationDeg: number;
  colorHex: string;
}

export interface FastenerWarning {
  fastenerId: string;
  assemblyId: string;
  severity: 'error' | 'warning';
  message: string;
}

export interface RoomFitReport {
  fitsWidth: boolean;
  fitsHeight: boolean;
  fitsDepth: boolean;
  doorClearsOuterBay: boolean;
  doorClearanceIn: number;
  widthGapIn: number;
  ceilingGapIn: number;
  floorFootprintPct: number;
  issues: string[];
}
