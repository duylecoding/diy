import * as THREE from 'three';
import type { RoomConfig, RoomFitReport } from '../domain/types';

export const INCH_SCALE = 0.05; // 20 inches = 1 Three.js unit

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

  // Center the project at X = 0; room extends symmetrically if wider than project
  const extraX = Math.max(0, w - projW);
  const xMin = -projW / 2 - extraX / 2;
  const xCenter = xMin + w / 2;

  // Floor plane with 1-ft (12") grid
  const floorGeo = new THREE.PlaneGeometry(w, d);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x1e2530,
    roughness: 0.92,
    metalness: 0.05,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(xCenter, -0.005, d / 2);
  floor.receiveShadow = true;
  group.add(floor);

  // 1-foot tile grid lines on floor
  const gridPoints: number[] = [];
  const step = 12 * INCH_SCALE;
  for (let gx = xMin; gx <= xMin + w + 0.001; gx += step) {
    gridPoints.push(gx, 0.002, 0, gx, 0.002, d);
  }
  for (let gz = 0; gz <= d + 0.001; gz += step) {
    gridPoints.push(xMin, 0.002, gz, xMin + w, 0.002, gz);
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(gridPoints, 3),
  );
  const gridMat = new THREE.LineBasicMaterial({
    color: 0x334155,
    transparent: true,
    opacity: 0.55,
  });
  group.add(new THREE.LineSegments(gridGeo, gridMat));

  if (!room.showRoom) {
    return group;
  }

  // Back wall
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ec,
    roughness: 0.95,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
  backWall.position.set(xCenter, h / 2, -0.01);
  group.add(backWall);

  // Left & Right translucent side walls
  const sideWallGeo = new THREE.PlaneGeometry(d, h);
  const leftWall = new THREE.Mesh(sideWallGeo, wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(xMin, h / 2, d / 2);
  group.add(leftWall);

  const rightWall = new THREE.Mesh(sideWallGeo, wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(xMin + w, h / 2, d / 2);
  group.add(rightWall);

  // Room wireframe bounding box (ceiling + wall edges)
  const roomBoxGeo = new THREE.BoxGeometry(w, h, d);
  const roomEdges = new THREE.EdgesGeometry(roomBoxGeo);
  const roomLines = new THREE.LineSegments(
    roomEdges,
    new THREE.LineBasicMaterial({
      color: fit.fitsWidth && fit.fitsHeight ? 0x64748b : 0xef4444,
      transparent: true,
      opacity: 0.7,
    }),
  );
  roomLines.position.set(xCenter, h / 2, d / 2);
  group.add(roomLines);

  // Right-side room door + 90-degree swing clearance arc
  if (room.showDoorSwing) {
    const doorW = room.rightDoorWidthIn * INCH_SCALE;
    const doorH = 80 * INCH_SCALE;
    const doorZ = room.rightDoorDistanceFromBackIn * INCH_SCALE;
    const doorX = xMin + w;
    const swingColor = fit.doorClearsOuterBay ? 0x22c55e : 0xef4444;

    // Door jamb outline on right wall
    const doorFrameGeo = new THREE.EdgesGeometry(
      new THREE.BoxGeometry(0.06, doorH, doorW),
    );
    const doorFrame = new THREE.LineSegments(
      doorFrameGeo,
      new THREE.LineBasicMaterial({ color: swingColor }),
    );
    doorFrame.position.set(doorX - 0.03, doorH / 2, doorZ + doorW / 2);
    group.add(doorFrame);

    // Door panel open 85 degrees into the room from hinge at z = doorZ
    const doorLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(doorW, doorH, 0.07),
      new THREE.MeshStandardMaterial({
        color: swingColor,
        transparent: true,
        opacity: 0.16,
        roughness: 0.7,
      }),
    );
    doorLeaf.position.set(doorX - doorW / 2, doorH / 2, doorZ + 0.04);
    group.add(doorLeaf);

    // Floor sweep arc
    const arcShape = new THREE.Shape();
    arcShape.moveTo(0, 0);
    arcShape.absarc(0, 0, doorW, 0, Math.PI / 2, false);
    arcShape.lineTo(0, 0);
    const arcGeo = new THREE.ShapeGeometry(arcShape, 24);
    const arcMesh = new THREE.Mesh(
      arcGeo,
      new THREE.MeshBasicMaterial({
        color: swingColor,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
      }),
    );
    arcMesh.rotation.x = Math.PI / 2;
    arcMesh.rotation.z = Math.PI / 2;
    arcMesh.position.set(doorX, 0.01, doorZ);
    group.add(arcMesh);
  }

  return group;
}
