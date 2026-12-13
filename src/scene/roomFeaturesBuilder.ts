import * as THREE from 'three';
import type { RoomConfig, RoomFitReport } from '../domain/types';

const INCH_SCALE = 0.05;

function createSkyViewTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#5b9bd5');
    grad.addColorStop(0.55, '#a8d1f0');
    grad.addColorStop(0.74, '#dbeafe');
    grad.addColorStop(0.76, '#6a8e58');
    grad.addColorStop(1, '#46633c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle soft clouds & distant treeline
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(75, 62, 42, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(175, 95, 52, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3b5733';
    for (let x = 0; x < 256; x += 22) {
      const h = 24 + ((x * 17) % 28);
      ctx.beginPath();
      ctx.arc(x + 10, 196 - h * 0.4, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the Front Wall Window with white casing, sill, outdoor sky/landscape view,
 * mullions, and adjustable roller shade (oriented facing -Z into the room).
 */
export function buildFrontWindowGroup(
  room: RoomConfig,
  xCenter: number,
  roomDepthWorld: number,
): THREE.Group {
  const group = new THREE.Group();
  const win = room.frontWindow;
  if (!win.enabled) return group;

  const w = win.widthIn * INCH_SCALE;
  const h = win.heightIn * INCH_SCALE;
  const sillY = win.sillHeightIn * INCH_SCALE;
  const zPos = roomDepthWorld - 0.04;

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.55,
  });

  // Outdoor sky view pane (visible through glass)
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map: createSkyViewTexture(),
      side: THREE.FrontSide,
    }),
  );
  skyPlane.rotation.y = Math.PI; // face -Z into room
  skyPlane.position.set(xCenter, sillY + h / 2, zPos);
  group.add(skyPlane);

  // Subtle window center divider + horizontal meeting rail
  const mullionMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
  const vBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, h, 0.05),
    mullionMat,
  );
  vBar.position.set(xCenter, sillY + h / 2, zPos - 0.03);
  const hBar = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.06, 0.05),
    mullionMat,
  );
  hBar.position.set(xCenter, sillY + h * 0.45, zPos - 0.03);
  group.add(vBar, hBar);

  // White window casing (top, left, right) + deeper sill
  const casingW = 3.25 * INCH_SCALE;
  const casingD = 0.75 * INCH_SCALE;
  const topCasing = new THREE.Mesh(
    new THREE.BoxGeometry(w + casingW * 2, casingW, casingD),
    trimMat,
  );
  topCasing.position.set(xCenter, sillY + h + casingW / 2, zPos - casingD / 2);

  const leftCasing = new THREE.Mesh(
    new THREE.BoxGeometry(casingW, h, casingD),
    trimMat,
  );
  leftCasing.position.set(xCenter - w / 2 - casingW / 2, sillY + h / 2, zPos - casingD / 2);

  const rightCasing = new THREE.Mesh(
    new THREE.BoxGeometry(casingW, h, casingD),
    trimMat,
  );
  rightCasing.position.set(xCenter + w / 2 + casingW / 2, sillY + h / 2, zPos - casingD / 2);

  const sill = new THREE.Mesh(
    new THREE.BoxGeometry(w + casingW * 2.4, 1.5 * INCH_SCALE, 3.0 * INCH_SCALE),
    trimMat,
  );
  sill.position.set(xCenter, sillY - 0.75 * INCH_SCALE, zPos - 1.5 * INCH_SCALE);
  group.add(topCasing, leftCasing, rightCasing, sill);

  // Roller shade cassette + fabric shade pulled down by shadeClosed
  const cassette = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 3.0 * INCH_SCALE, 2.5 * INCH_SCALE),
    trimMat,
  );
  cassette.position.set(xCenter, sillY + h - 1.0 * INCH_SCALE, zPos - 1.4 * INCH_SCALE);
  group.add(cassette);

  if (win.shadeClosed > 0.02) {
    const shadeH = h * Math.min(1, Math.max(0.05, win.shadeClosed));
    const shade = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.04, shadeH, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xdedad2, roughness: 0.92 }),
    );
    shade.position.set(
      xCenter,
      sillY + h - shadeH / 2,
      zPos - 1.1 * INCH_SCALE,
    );
    group.add(shade);
  }

  return group;
}

/**
 * Builds crisp 3D Single or Double French White Doors on the Right Wall,
 * complete with casing trim, 3-panel door styling, matte-black knobs, and swing arc.
 */
export function buildRightDoorsGroup(
  room: RoomConfig,
  doorX: number,
  fit: RoomFitReport,
): THREE.Group {
  const group = new THREE.Group();
  const leafW = room.rightDoorWidthIn * INCH_SCALE;
  const totalW = room.rightDoorDouble ? leafW * 2 : leafW;
  const doorH = 80 * INCH_SCALE;
  // rightDoorDistanceFromBackIn (17") is the remaining gap from the back wall
  // when the 30" door is swung WIDE OPEN (~165° back toward the back wall).
  // Therefore the hinge sits at openStopZ + leafW (17" + 30" = 47" from back wall).
  const openStopZ = room.rightDoorDistanceFromBackIn * INCH_SCALE;
  const trimW = 3.25 * INCH_SCALE;
  const trimD = 0.75 * INCH_SCALE;
  const hingeZ = openStopZ + leafW;
  const swingColor = fit.doorClearsOuterBay ? 0x22c55e : 0xef4444;

  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.55,
  });
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.65,
  });
  const knobMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.35,
    metalness: 0.6,
  });

  // Outer door casing trim along right wall (around hingeZ .. hingeZ + totalW)
  const topTrim = new THREE.Mesh(
    new THREE.BoxGeometry(trimD, trimW, totalW + trimW * 2),
    whiteMat,
  );
  topTrim.position.set(doorX - trimD / 2, doorH + trimW / 2, hingeZ + totalW / 2);

  const backTrim = new THREE.Mesh(
    new THREE.BoxGeometry(trimD, doorH, trimW),
    whiteMat,
  );
  backTrim.position.set(doorX - trimD / 2, doorH / 2, hingeZ - trimW / 2);

  const frontTrim = new THREE.Mesh(
    new THREE.BoxGeometry(trimD, doorH, trimW),
    whiteMat,
  );
  frontTrim.position.set(
    doorX - trimD / 2,
    doorH / 2,
    hingeZ + totalW + trimW / 2,
  );
  group.add(topTrim, backTrim, frontTrim);

  // Dark hallway recess behind the open door
  const recess = new THREE.Mesh(
    new THREE.PlaneGeometry(leafW, doorH),
    new THREE.MeshBasicMaterial({ color: 0x333942, side: THREE.FrontSide }),
  );
  recess.rotation.y = -Math.PI / 2;
  recess.position.set(doorX - 0.02, doorH / 2, hingeZ + leafW / 2);
  group.add(recess);

  // Helper to build a 3-panel door leaf
  const makeDoorLeaf = (width: number, knobOnLeft: boolean) => {
    const leaf = new THREE.Group();
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(width, doorH - 0.04, 0.08),
      whiteMat,
    );
    slab.castShadow = true;
    leaf.add(slab);

    [doorH * 0.28, 0, -doorH * 0.28].forEach((py) => {
      const inset = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.68, doorH * 0.21, 0.095),
        panelMat,
      );
      inset.position.y = py;
      leaf.add(inset);
    });

    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), knobMat);
    knob.position.set(knobOnLeft ? -width * 0.4 : width * 0.4, -doorH * 0.05, 0.07);
    const knobBack = knob.clone();
    knobBack.position.z = -0.07;
    leaf.add(knob, knobBack);
    return leaf;
  };

  // Left door leaf pivoted from hingeZ (47"), swung wide open (~160° toward back wall)
  // so its far edge stops right at ~17" from the back wall (just like the video!).
  const openSweepRad = (160 * Math.PI) / 180;
  const pivot = new THREE.Group();
  pivot.position.set(doorX - 0.05, doorH / 2, hingeZ);
  const openLeaf = makeDoorLeaf(leafW, true);
  // At rotation.y = 0, leaf lies along +Z (closed); rotating clockwise by -openSweepRad swings it into room (-X) and back toward -Z!
  openLeaf.rotation.y = -Math.PI / 2;
  openLeaf.position.set(0, 0, leafW / 2);
  pivot.add(openLeaf);
  pivot.rotation.y = -openSweepRad;
  pivot.traverse((o) => {
    o.userData = { ignoreRaycast: true };
  });
  group.add(pivot);

  // Second French door leaf closed flush in right half of frame
  if (room.rightDoorDouble) {
    const closedLeaf = makeDoorLeaf(leafW, false);
    closedLeaf.rotation.y = -Math.PI / 2;
    closedLeaf.position.set(doorX - 0.05, doorH / 2, hingeZ + leafW * 1.5);
    group.add(closedLeaf);
  }

  // Floor swing clearance arc centered on hingeZ (sweeping 160° from closed +Z, into -X room, to wide open -Z)
  if (room.showDoorSwing) {
    const arcShape = new THREE.Shape();
    arcShape.moveTo(0, 0);
    arcShape.absarc(0, 0, leafW, Math.PI / 2, Math.PI / 2 + openSweepRad, false);
    arcShape.lineTo(0, 0);
    const arcGeo = new THREE.ShapeGeometry(arcShape, 32);
    arcGeo.rotateX(Math.PI / 2);
    const arcMesh = new THREE.Mesh(
      arcGeo,
      new THREE.MeshBasicMaterial({
        color: swingColor,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
      }),
    );
    arcMesh.position.set(doorX, 0.012, hingeZ);
    arcMesh.userData = { ignoreRaycast: true };
    group.add(arcMesh);
  }

  return group;
}
