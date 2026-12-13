import * as THREE from 'three';
import type { RoomConfig, RoomFitReport, WallFinish } from '../domain/types';
import {
  buildFrontWindowGroup,
  buildRightDoorsGroup,
} from './roomFeaturesBuilder';

export const INCH_SCALE = 0.05; // 20 inches = 1 Three.js unit

function buildWallSurface(
  lengthIn: number,
  heightIn: number,
  finish: WallFinish,
): THREE.Group {
  const group = new THREE.Group();
  const len = lengthIn * INCH_SCALE;
  const h = heightIn * INCH_SCALE;

  if (finish.style === 'transparent') {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.colorHex),
      roughness: 0.9,
      transparent: true,
      opacity: 0.16,
      side: THREE.FrontSide,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(len, h), mat);
    plane.position.set(0, h / 2, 0);
    plane.userData = { ignoreRaycast: true };
    group.add(plane);
    return group;
  }

  if (finish.style === 'wood-slats') {
    const feltMat = new THREE.MeshStandardMaterial({
      color: 0x1e2024,
      roughness: 0.95,
      side: THREE.FrontSide,
    });
    const backing = new THREE.Mesh(new THREE.PlaneGeometry(len, h), feltMat);
    backing.position.set(0, h / 2, 0);
    backing.receiveShadow = true;
    group.add(backing);

    const slatW = 1.75 * INCH_SCALE;
    const slatD = 0.75 * INCH_SCALE;
    const pitch = 2.75 * INCH_SCALE;
    const count = Math.max(1, Math.floor(len / pitch));

    const slatGeo = new THREE.BoxGeometry(slatW, h, slatD);
    const slatMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.colorHex),
      roughness: 0.65,
      metalness: 0.04,
    });
    const instanced = new THREE.InstancedMesh(slatGeo, slatMat, count);
    instanced.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const startX = -((count - 1) * pitch) / 2;
    for (let i = 0; i < count; i++) {
      dummy.position.set(startX + i * pitch, h / 2, slatD / 2);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
    group.add(instanced);
    return group;
  }

  const drywallMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(finish.colorHex),
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.FrontSide,
  });
  const basePlane = new THREE.Mesh(new THREE.PlaneGeometry(len, h), drywallMat);
  basePlane.position.set(0, h / 2, 0);
  basePlane.receiveShadow = true;
  group.add(basePlane);

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.6,
  });
  const baseboard = new THREE.Mesh(
    new THREE.BoxGeometry(len, 5.5 * INCH_SCALE, 0.5 * INCH_SCALE),
    trimMat,
  );
  baseboard.position.set(0, 2.75 * INCH_SCALE, 0.25 * INCH_SCALE);
  group.add(baseboard);

  if (finish.style === 'board-batten') {
    const battenMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.colorHex),
      roughness: 0.78,
    });
    const pitch = 16 * INCH_SCALE;
    const count = Math.max(2, Math.floor(len / pitch) + 1);
    const battenGeo = new THREE.BoxGeometry(
      2.25 * INCH_SCALE,
      h,
      0.65 * INCH_SCALE,
    );
    const inst = new THREE.InstancedMesh(battenGeo, battenMat, count);
    const dummy = new THREE.Object3D();
    const startX = -((count - 1) * pitch) / 2;
    for (let i = 0; i < count; i++) {
      dummy.position.set(startX + i * pitch, h / 2, 0.325 * INCH_SCALE);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(len, 3.5 * INCH_SCALE, 0.75 * INCH_SCALE),
      battenMat,
    );
    rail.position.set(0, h - 1.75 * INCH_SCALE, 0.375 * INCH_SCALE);
    group.add(rail);
  }

  return group;
}

export function buildRoomGroup(
  room: RoomConfig,
  projectWidthIn: number,
  fit: RoomFitReport,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'room-envelope';

  const w = room.widthIn * INCH_SCALE;
  const h = room.heightIn * INCH_SCALE;
  const d = room.depthIn * INCH_SCALE;
  const projW = projectWidthIn * INCH_SCALE;

  const extraX = Math.max(0, w - projW);
  const xMin = -projW / 2 - extraX / 2;
  const xCenter = xMin + w / 2;

  // Floor plane with carpet / hardwood / grid style
  const floorRoughness =
    room.floorStyle === 'carpet'
      ? 0.98
      : room.floorStyle === 'grid'
        ? 0.9
        : 0.58;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(room.floorColorHex),
      roughness: floorRoughness,
      metalness: 0.02,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(xCenter, -0.005, d / 2);
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle 1-ft reference grid (softer on carpet/wood, stronger on grid mode)
  const gridPoints: number[] = [];
  const step = 12 * INCH_SCALE;
  for (let gx = xMin; gx <= xMin + w + 0.001; gx += step) {
    gridPoints.push(gx, 0.003, 0, gx, 0.003, d);
  }
  for (let gz = 0; gz <= d + 0.001; gz += step) {
    gridPoints.push(xMin, 0.003, gz, xMin + w, 0.003, gz);
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(gridPoints, 3),
  );
  group.add(
    new THREE.LineSegments(
      gridGeo,
      new THREE.LineBasicMaterial({
        color: room.floorStyle === 'grid' ? 0x475569 : 0x7c7265,
        transparent: true,
        opacity: room.floorStyle === 'grid' ? 0.5 : 0.16,
      }),
    ),
  );

  if (!room.showRoom) {
    return group;
  }

  // Back wall (faces +Z into room)
  const backWall = buildWallSurface(room.widthIn, room.heightIn, room.walls.back);
  backWall.position.set(xCenter, 0, -0.02);
  group.add(backWall);

  // Left wall (faces +X into room)
  const leftWall = buildWallSurface(room.depthIn, room.heightIn, room.walls.left);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(xMin - 0.01, 0, d / 2);
  group.add(leftWall);

  // Right wall (faces -X into room)
  const rightWall = buildWallSurface(
    room.depthIn,
    room.heightIn,
    room.walls.right,
  );
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(xMin + w + 0.01, 0, d / 2);
  group.add(rightWall);

  // Front wall (faces -Z into room — invisible from outside orbit, visible from Inside Room!)
  const frontWall = buildWallSurface(
    room.widthIn,
    room.heightIn,
    room.walls.front,
  );
  frontWall.rotation.y = Math.PI;
  frontWall.position.set(xCenter, 0, d + 0.01);
  group.add(frontWall);

  // Front window with sky view & roller shade
  group.add(buildFrontWindowGroup(room, xCenter, d));

  // Right wall double French or single entry doors
  group.add(buildRightDoorsGroup(room, xMin + w, fit));

  // Ceiling plane (faces -Y down into room, invisible from above)
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.95,
      side: THREE.FrontSide,
    }),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(xCenter, h + 0.01, d / 2);
  group.add(ceiling);

  // Room wireframe bounding box
  const roomLines = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)),
    new THREE.LineBasicMaterial({
      color: fit.fitsWidth && fit.fitsHeight ? 0x64748b : 0xef4444,
      transparent: true,
      opacity: 0.45,
    }),
  );
  roomLines.position.set(xCenter, h / 2, d / 2);
  group.add(roomLines);

  return group;
}
