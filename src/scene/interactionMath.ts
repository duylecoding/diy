import * as THREE from 'three';
import { INCH_SCALE } from './roomBuilder';

export type ViewportTool = 'orbit' | 'pan' | 'move' | 'ruler';

export interface RulerDragState {
  start: THREE.Vector3 | null;
  end: THREE.Vector3 | null;
  isDragging: boolean;
}

export interface FurnitureDragSession {
  furnitureId: string;
  /** Horizontal plane height (world Y) where the pointer first grabbed the item */
  dragPlaneY: number;
  /** Offset (itemCenter - initialHit) in room inches so clicking never jumps */
  grabOffsetXIn: number;
  grabOffsetZIn: number;
}

export function computeDistanceInches(
  a: THREE.Vector3 | null,
  b: THREE.Vector3 | null,
): number | null {
  if (!a || !b) return null;
  return Number((a.distanceTo(b) / INCH_SCALE).toFixed(2));
}

/**
 * Converts a Three.js world-space point (x, z) into exact un-snapped room inches
 * relative to the left wall (x = 0) and back wall (z = 0).
 */
export function worldPointToRawRoomInches(
  worldPoint: THREE.Vector3,
  projectWidthIn: number,
): { xIn: number; zIn: number } {
  return {
    xIn: worldPoint.x / INCH_SCALE + projectWidthIn / 2,
    zIn: worldPoint.z / INCH_SCALE,
  };
}

/**
 * Starts a zero-jump furniture drag session by capturing the grab offset
 * between the item's current center and where the cursor clicked on it.
 */
export function beginFurnitureDrag(
  furnitureId: string,
  itemXIn: number,
  itemZIn: number,
  hitPointWorld: THREE.Vector3,
  projectWidthIn: number,
): FurnitureDragSession {
  const hitRoom = worldPointToRawRoomInches(hitPointWorld, projectWidthIn);
  return {
    furnitureId,
    dragPlaneY: hitPointWorld.y,
    grabOffsetXIn: itemXIn - hitRoom.xIn,
    grabOffsetZIn: itemZIn - hitRoom.zIn,
  };
}

/**
 * Applies a drag pointer hit on the horizontal plane Y = session.dragPlaneY,
 * preserving the initial grab offset so movement is 1:1 with zero jump.
 */
export function applyFurnitureDrag(
  session: FurnitureDragSession,
  currentPlaneHitWorld: THREE.Vector3,
  projectWidthIn: number,
  roomWidthIn: number,
  roomDepthIn: number,
): { xIn: number; zIn: number } {
  const hitRoom = worldPointToRawRoomInches(currentPlaneHitWorld, projectWidthIn);
  const rawX = hitRoom.xIn + session.grabOffsetXIn;
  const rawZ = hitRoom.zIn + session.grabOffsetZIn;

  const extraX = Math.max(0, roomWidthIn - projectWidthIn);
  const minX = -extraX / 2 + 4;
  const maxX = projectWidthIn + extraX / 2 - 4;

  const snap = (v: number) => Math.round(v * 4) / 4; // fine 0.25" snap for smooth 1:1 feel
  return {
    xIn: snap(THREE.MathUtils.clamp(rawX, minX, maxX)),
    zIn: snap(THREE.MathUtils.clamp(rawZ, 4, Math.max(12, roomDepthIn - 4))),
  };
}

/**
 * Collects ONLY solid pickable Mesh objects from a group (excluding LineSegments,
 * Sprites, and helper overlays like door swing arcs) so raycasting is exact 1:1.
 */
export function collectSolidMeshes(root: THREE.Object3D | null): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = [];
  if (!root) return meshes;
  root.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh &&
      obj.visible &&
      !obj.userData?.ignoreRaycast
    ) {
      meshes.push(obj);
    }
  });
  return meshes;
}

export function beginRulerDrag(point: THREE.Vector3): RulerDragState {
  return { start: point.clone(), end: point.clone(), isDragging: true };
}

export function updateRulerDrag(
  state: RulerDragState,
  point: THREE.Vector3,
): RulerDragState {
  if (!state.isDragging || !state.start) return state;
  return { ...state, end: point.clone() };
}

export function endRulerDrag(
  state: RulerDragState,
  point?: THREE.Vector3,
): RulerDragState {
  if (!state.isDragging) return state;
  return {
    start: state.start,
    end: point ? point.clone() : state.end,
    isDragging: false,
  };
}
