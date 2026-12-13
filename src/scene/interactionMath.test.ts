import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  applyFurnitureDrag,
  beginFurnitureDrag,
  beginRulerDrag,
  collectSolidMeshes,
  computeDistanceInches,
  endRulerDrag,
  updateRulerDrag,
} from './interactionMath';
import { INCH_SCALE } from './roomBuilder';

describe('click-and-drag ruler math', () => {
  it('tracks start, live drag updates, and final locked distance in inches', () => {
    const startPt = new THREE.Vector3(0, 0, 0);
    let state = beginRulerDrag(startPt);
    expect(state.isDragging).toBe(true);
    expect(computeDistanceInches(state.start, state.end)).toBe(0);

    const midPt = new THREE.Vector3(60 * INCH_SCALE, 0, 0);
    state = updateRulerDrag(state, midPt);
    expect(computeDistanceInches(state.start, state.end)).toBe(60);

    const endPt = new THREE.Vector3(30 * INCH_SCALE, 40 * INCH_SCALE, 0);
    state = endRulerDrag(state, endPt);
    expect(state.isDragging).toBe(false);
    expect(computeDistanceInches(state.start, state.end)).toBe(50);

    const ignored = updateRulerDrag(state, new THREE.Vector3(99, 99, 99));
    expect(computeDistanceInches(ignored.start, ignored.end)).toBe(50);
  });
});

describe('zero-jump 1:1 furniture drag math', () => {
  it('produces zero shift when clicking off-center on a furniture piece', () => {
    const projW = 126.5;
    const itemX = 63.25;
    const itemZ = 36;
    // Click 8" off-center in X, 5" off-center in Z, and 28" high on chair backrest
    const grabHit = new THREE.Vector3(
      (itemX + 8 - projW / 2) * INCH_SCALE,
      28 * INCH_SCALE,
      (itemZ + 5) * INCH_SCALE,
    );

    const session = beginFurnitureDrag('chair-1', itemX, itemZ, grabHit, projW);
    expect(session.dragPlaneY).toBeCloseTo(28 * INCH_SCALE);

    // Zero movement => exact same item position (zero jump!)
    const pos0 = applyFurnitureDrag(session, grabHit, projW, 126.5, 180);
    expect(pos0.xIn).toBe(63.25);
    expect(pos0.zIn).toBe(36);

    // Drag +12" in X and +8" in Z => exact 1:1 delta
    const movedHit = new THREE.Vector3(
      grabHit.x + 12 * INCH_SCALE,
      session.dragPlaneY,
      grabHit.z + 8 * INCH_SCALE,
    );
    const pos1 = applyFurnitureDrag(session, movedHit, projW, 126.5, 180);
    expect(pos1.xIn).toBe(75.25);
    expect(pos1.zIn).toBe(44);
  });

  it('clamps dragged furniture inside room bounds', () => {
    const session = beginFurnitureDrag(
      'chair-1',
      60,
      40,
      new THREE.Vector3(0, 0, 40 * INCH_SCALE),
      126.5,
    );
    const farHit = new THREE.Vector3(50, 0, 50);
    const clamped = applyFurnitureDrag(session, farHit, 126.5, 126.5, 180);
    expect(clamped.xIn).toBeLessThanOrEqual(122.5);
    expect(clamped.zIn).toBeLessThanOrEqual(176);
  });
});

describe('collectSolidMeshes', () => {
  it('excludes LineSegments, Sprites, and ignoreRaycast helper meshes', () => {
    const group = new THREE.Group();
    const solidBox = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1));
    const helperArc = new THREE.Mesh(new THREE.PlaneGeometry(1, 1));
    helperArc.userData = { ignoreRaycast: true };
    const wireframe = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
    );
    const label = new THREE.Sprite();

    group.add(solidBox, helperArc, wireframe, label);

    const collected = collectSolidMeshes(group);
    expect(collected).toHaveLength(1);
    expect(collected[0]).toBe(solidBox);
  });
});
