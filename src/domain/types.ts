export type Vec3 = [number, number, number];

export type MaterialRole =
  | 'paint'
  | 'wood'
  | 'framing'
  | 'plywood_raw'
  | 'hardware'
  | 'trim'
  | 'back_panel'
  | 'stud';

export type ViewMode = 'solid' | 'xray' | 'material';

export type CameraPreset = 'iso' | 'front' | 'top' | 'side' | 'desk';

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
  category: 'base' | 'cabinet' | 'desk' | 'bookcase' | 'trim' | 'framing';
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
  widthIn: number;
  depthIn: number;
  heightIn: number;
  showRoom: boolean;
  rightDoorWidthIn: number;
  rightDoorDistanceFromBackIn: number;
  showDoorSwing: boolean;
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
  room: RoomConfig;
  sourceMarkdown?: string;
}

export interface FinishSelection {
  paintId: string;
  woodId: string;
  hardwareId: string;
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
