import * as THREE from 'three';
import { getScrewById, resolvePartHex } from '../domain/palettes';
import type {
  FastenerJoint,
  FastenerWarning,
  FinishSelection,
  PartBlock,
  ViewMode,
} from '../domain/types';
import { INCH_SCALE } from './roomBuilder';

export interface AnimatedPartHandle {
  part: PartBlock;
  group: THREE.Group;
  mesh: THREE.Mesh;
  baseCenter: THREE.Vector3;
}

export interface AnimatedFastenerHandle {
  joint: FastenerJoint;
  group: THREE.Group;
  basePos: THREE.Vector3;
}

export function buildPartMesh(
  part: PartBlock,
  projectWidthIn: number,
  finish: FinishSelection,
  viewMode: ViewMode,
  isSelected: boolean,
  isHovered: boolean,
): AnimatedPartHandle {
  const group = new THREE.Group();
  const w = Math.max(0.15, part.size[0]) * INCH_SCALE;
  const h = Math.max(0.15, part.size[1]) * INCH_SCALE;
  const d = Math.max(0.15, part.size[2]) * INCH_SCALE;

  const cx = (part.position[0] + part.size[0] / 2 - projectWidthIn / 2) * INCH_SCALE;
  const cy = (part.position[1] + part.size[1] / 2) * INCH_SCALE;
  const cz = (part.position[2] + part.size[2] / 2) * INCH_SCALE;

  const baseCenter = new THREE.Vector3(cx, cy, cz);
  group.position.copy(baseCenter);

  const hex = resolvePartHex(part.role, finish, viewMode, part.colorHex);
  const isXrayOuter =
    viewMode === 'xray' &&
    (part.role === 'paint' ||
      part.role === 'trim' ||
      part.role === 'back_panel' ||
      part.role === 'concrete' ||
      part.role === 'stone' ||
      part.role === 'roof');
  const isWater = part.role === 'water';
  const isGlass = part.role === 'glass';
  const isLightFixture = part.role === 'light_fixture';

  const roughness = isWater
    ? 0.12
    : isGlass
      ? 0.15
      : part.role === 'hardware'
        ? 0.35
        : part.role === 'wood'
          ? 0.55
          : part.role === 'turf' || part.role === 'mulch' || part.role === 'foliage'
            ? 0.92
            : 0.75;

  const metalness = isWater
    ? 0.15
    : isGlass
      ? 0.25
      : part.role === 'hardware'
        ? 0.65
        : 0.04;

  const opacity =
    part.role === 'stud'
      ? viewMode === 'xray'
        ? 0.85
        : 0.25
      : isXrayOuter
        ? 0.24
        : isWater
          ? 0.78
          : isGlass
            ? 0.48
            : 1;

  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness,
    metalness,
    transparent: isXrayOuter || part.role === 'stud' || isWater || isGlass,
    opacity,
    emissive: isSelected
      ? new THREE.Color(0x38bdf8)
      : isHovered
        ? new THREE.Color(0x60a5fa)
        : isLightFixture
          ? new THREE.Color(0xfbbf24)
          : isWater
            ? new THREE.Color(0x0369a1)
            : new THREE.Color(0x000000),
    emissiveIntensity: isSelected
      ? 0.24
      : isHovered
        ? 0.14
        : isLightFixture
          ? 0.9
          : isWater
            ? 0.16
            : 0,
  });

  let geo: THREE.BufferGeometry;
  if (part.shape === 'cone') {
    const radius = Math.max(w, d) / 2;
    geo = new THREE.ConeGeometry(radius, h, 10);
  } else if (part.shape === 'cylinder') {
    const radius = Math.max(w, d) / 2;
    geo = new THREE.CylinderGeometry(radius, radius, h, 12);
  } else {
    geo = new THREE.BoxGeometry(w, h, d);
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = !isXrayOuter && part.role !== 'stud' && !isWater && !isGlass;
  mesh.receiveShadow = true;
  mesh.userData = {
    partId: part.id,
    assemblyId: part.assemblyId,
  };
  group.add(mesh);

  // Crisp blocky CAD edge outline (softer on organic foliage / water)
  const showEdges = part.shape !== 'cone' && part.shape !== 'cylinder' || isSelected || isHovered;
  if (showEdges) {
    const edgeColor = isSelected
      ? 0x38bdf8
      : isHovered
        ? 0x93c5fd
        : isWater
          ? 0x7dd3fc
          : 0x0f172a;
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({
        color: edgeColor,
        transparent: true,
        opacity: isSelected ? 0.95 : isXrayOuter ? 0.28 : isWater ? 0.35 : 0.38,
      }),
    );
    group.add(edges);
  }

  return { part, group, mesh, baseCenter };
}

export function buildFastenerMarkers(
  joint: FastenerJoint,
  projectWidthIn: number,
  warnings: FastenerWarning[],
  isSelectedAssembly: boolean,
): AnimatedFastenerHandle[] {
  const spec = getScrewById(joint.screwTypeId);
  const hasError = warnings.some(
    (w) => w.fastenerId === joint.id && w.severity === 'error',
  );
  const colorHex = hasError ? '#ef4444' : spec.color;

  const shaftLen = Math.max(0.6, joint.lengthIn) * INCH_SCALE;
  const headRadius = (isSelectedAssembly || hasError ? 0.32 : 0.22) * INCH_SCALE;
  const shaftRadius = 0.1 * INCH_SCALE;

  const dir = new THREE.Vector3(...joint.direction).normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir,
  );

  return joint.positions.map((pos) => {
    const group = new THREE.Group();
    const bx = (pos[0] - projectWidthIn / 2) * INCH_SCALE;
    const by = pos[1] * INCH_SCALE;
    const bz = pos[2] * INCH_SCALE;
    const basePos = new THREE.Vector3(bx, by, bz);
    group.position.copy(basePos);

    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      emissive: new THREE.Color(colorHex),
      emissiveIntensity: hasError ? 0.65 : isSelectedAssembly ? 0.35 : 0.15,
      roughness: 0.3,
      metalness: 0.5,
    });

    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(headRadius, headRadius * 0.8, 0.14 * INCH_SCALE, 8),
      mat,
    );
    head.quaternion.copy(quat);
    head.userData = { assemblyId: joint.assemblyId, fastenerId: joint.id };
    group.add(head);

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(shaftRadius, shaftRadius * 0.5, shaftLen, 6),
      mat,
    );
    shaft.quaternion.copy(quat);
    shaft.position.copy(dir.clone().multiplyScalar(shaftLen / 2));
    shaft.userData = { assemblyId: joint.assemblyId, fastenerId: joint.id };
    group.add(shaft);

    return { joint, group, basePos };
  });
}
