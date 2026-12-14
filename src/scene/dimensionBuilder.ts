import * as THREE from 'three';
import type { ProjectPlan } from '../domain/types';
import { formatFeetInches } from '../domain/validation';
import { INCH_SCALE } from './roomBuilder';

export function createLabelSprite(
  text: string,
  bgColor = 'rgba(15, 23, 42, 0.92)',
  borderColor = '#38bdf8',
  textColor = '#f8fafc',
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = '700 28px "JetBrains Mono", ui-monospace, monospace';

  let textW = 180;
  if (ctx) {
    ctx.font = font;
    textW = Math.ceil(ctx.measureText(text).width);
  }

  const padX = 22;
  const w = Math.max(96, textW + padX * 2);
  const h = 52;
  canvas.width = w;
  canvas.height = h;

  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 4;
    const r = 12;
    ctx.beginPath();
    ctx.moveTo(r, 2);
    ctx.lineTo(w - r, 2);
    ctx.quadraticCurveTo(w - 2, 2, w - 2, r);
    ctx.lineTo(w - 2, h - r);
    ctx.quadraticCurveTo(w - 2, h - 2, w - r, h - 2);
    ctx.lineTo(r, h - 2);
    ctx.quadraticCurveTo(2, h - 2, 2, h - r);
    ctx.lineTo(2, r);
    ctx.quadraticCurveTo(2, 2, r, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = font;
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({
    map: texture,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  const scaleH = 0.28;
  sprite.scale.set((w / h) * scaleH, scaleH, 1);
  sprite.renderOrder = 20;
  return sprite;
}

export function buildDimensionLine(
  a: THREE.Vector3,
  b: THREE.Vector3,
  label: string,
  colorHex = '#38bdf8',
): THREE.Group {
  const group = new THREE.Group();
  const color = new THREE.Color(colorHex);

  const lineGeo = new THREE.BufferGeometry().setFromPoints([a, b]);
  const lineMat = new THREE.LineBasicMaterial({
    color,
    depthTest: false,
    transparent: true,
    opacity: 0.95,
  });
  const line = new THREE.Line(lineGeo, lineMat);
  line.renderOrder = 18;
  group.add(line);

  // Endpoint dots
  const dotGeo = new THREE.SphereGeometry(0.045, 10, 10);
  const dotMat = new THREE.MeshBasicMaterial({ color, depthTest: false });
  const dotA = new THREE.Mesh(dotGeo, dotMat);
  dotA.position.copy(a);
  dotA.renderOrder = 19;
  const dotB = new THREE.Mesh(dotGeo, dotMat);
  dotB.position.copy(b);
  dotB.renderOrder = 19;
  group.add(dotA, dotB);

  const mid = a.clone().add(b).multiplyScalar(0.5);
  const sprite = createLabelSprite(label, 'rgba(12, 17, 24, 0.92)', colorHex);
  sprite.position.copy(mid);
  group.add(sprite);

  return group;
}

function toWorld(xIn: number, yIn: number, zIn: number, projW: number): THREE.Vector3 {
  return new THREE.Vector3(
    (xIn - projW / 2) * INCH_SCALE,
    yIn * INCH_SCALE,
    zIn * INCH_SCALE,
  );
}

export function buildProjectDimensionsGroup(
  plan: ProjectPlan,
  selectedAssemblyId: string | null,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'dimensions-overlay';

  const W = plan.widthIn;
  const H = plan.heightIn;
  const D = plan.maxDepthIn;
  const isOutdoor = plan.room.environment === 'outdoor';

  if (isOutdoor) {
    // Outdoor backyard dimensions (scaled cleanly for large lots)
    const labelScale = 2.6;
    const addScaledDim = (
      a: THREE.Vector3,
      b: THREE.Vector3,
      label: string,
      colorHex: string,
    ) => {
      const dim = buildDimensionLine(a, b, label, colorHex);
      dim.traverse((obj) => {
        if (obj instanceof THREE.Sprite) {
          obj.scale.multiplyScalar(labelScale);
        }
      });
      group.add(dim);
    };

    // Lot width & depth
    addScaledDim(
      toWorld(0, 6, plan.room.depthIn - 12, W),
      toWorld(plan.room.widthIn, 6, plan.room.depthIn - 12, W),
      `Yard W: ${formatFeetInches(plan.room.widthIn)}`,
      '#94a3b8',
    );
    addScaledDim(
      toWorld(12, 6, 0, W),
      toWorld(12, 6, plan.room.depthIn, W),
      `Yard D: ${formatFeetInches(plan.room.depthIn)}`,
      '#94a3b8',
    );

    // Pool-specific callouts for the 16' x 60' Backyard Pool preset
    if (plan.id.startsWith('backyard-pool') || plan.widthIn >= 900) {
      addScaledDim(
        toWorld(96, 38, 560, W),
        toWorld(816, 38, 560, W),
        `Saltwater Pool: 60' 0" × 16' 0"`,
        '#38bdf8',
      );
      addScaledDim(
        toWorld(828, 38, 368, W),
        toWorld(828, 38, 560, W),
        `16' 0" W`,
        '#38bdf8',
      );
      addScaledDim(
        toWorld(668, 126, 212, W),
        toWorld(824, 126, 212, W),
        `Pergola Pad: 13' × 13' 4"`,
        '#f59e0b',
      );
      addScaledDim(
        toWorld(76, 86, 412, W),
        toWorld(76, 86, 478, W),
        `Waterfall: 5' 6"`,
        '#34d399',
      );
    }

    return group;
  }

  // Overall Width across top
  group.add(
    buildDimensionLine(
      toWorld(0, H + 5, 12.5, W),
      toWorld(W, H + 5, 12.5, W),
      `W: ${W}" (${formatFeetInches(W)})`,
      '#38bdf8',
    ),
  );

  // Overall Height along left edge
  group.add(
    buildDimensionLine(
      toWorld(-6, 0, 13, W),
      toWorld(-6, H, 13, W),
      `H: ${H}" (${formatFeetInches(H)})`,
      '#38bdf8',
    ),
  );

  // Max Depth along right lower side
  group.add(
    buildDimensionLine(
      toWorld(W + 4, 31.125, 0, W),
      toWorld(W + 4, 31.125, D, W),
      `Max D: ${D}"`,
      '#a78bfa',
    ),
  );

  // Specific Built-In Library Desk callouts when matching layout
  if (plan.id.startsWith('builtin-library-desk') || plan.widthIn === 126.5) {
    // Center 60" desk width
    group.add(
      buildDimensionLine(
        toWorld(33.25, 34, 18.2, W),
        toWorld(93.25, 34, 18.2, W),
        `Desk: 60.00" W × 17.75" D`,
        '#f59e0b',
      ),
    );
    // Desk height from floor
    group.add(
      buildDimensionLine(
        toWorld(63.25, 0, 18.5, W),
        toWorld(63.25, 31.125, 18.5, W),
        `31.13" H`,
        '#f59e0b',
      ),
    );
    // Alcove height (desk to bridge)
    group.add(
      buildDimensionLine(
        toWorld(63.25, 31.125, 12.2, W),
        toWorld(63.25, 77.625, 12.2, W),
        `Alcove: 46.50" H`,
        '#34d399',
      ),
    );
    // Outer bay width
    group.add(
      buildDimensionLine(
        toWorld(3.25, 2.8, 16.5, W),
        toWorld(33.25, 2.8, 16.5, W),
        `Bay: 30.00" W`,
        '#34d399',
      ),
    );
  }

  // Room floor width & depth labels
  if (plan.room.showRoom) {
    const extraX = Math.max(0, plan.room.widthIn - W);
    const rxMin = -extraX / 2;
    const rxMax = W + extraX / 2;
    group.add(
      buildDimensionLine(
        toWorld(rxMin, 1, plan.room.depthIn - 2, W),
        toWorld(rxMax, 1, plan.room.depthIn - 2, W),
        `Room W: ${formatFeetInches(plan.room.widthIn)}`,
        '#94a3b8',
      ),
    );
    group.add(
      buildDimensionLine(
        toWorld(rxMin + 2, 1, 0, W),
        toWorld(rxMin + 2, 1, plan.room.depthIn, W),
        `Room D: ${formatFeetInches(plan.room.depthIn)}`,
        '#94a3b8',
      ),
    );
  }

  // Selected assembly bounding box callout
  if (selectedAssemblyId) {
    const parts = plan.parts.filter((p) => p.assemblyId === selectedAssemblyId);
    if (parts.length > 0) {
      let minX = Infinity;
      let minY = Infinity;
      let minZ = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let maxZ = -Infinity;
      for (const p of parts) {
        minX = Math.min(minX, p.position[0]);
        minY = Math.min(minY, p.position[1]);
        minZ = Math.min(minZ, p.position[2]);
        maxX = Math.max(maxX, p.position[0] + p.size[0]);
        maxY = Math.max(maxY, p.position[1] + p.size[1]);
        maxZ = Math.max(maxZ, p.position[2] + p.size[2]);
      }
      const asm = plan.assemblies.find((a) => a.id === selectedAssemblyId);
      const pop = asm?.popOutOffset ?? [0, 0, 0];
      const sw = Number((maxX - minX).toFixed(2));
      const sh = Number((maxY - minY).toFixed(2));
      const sd = Number((maxZ - minZ).toFixed(2));

      const labelPos = toWorld(
        (minX + maxX) / 2 + pop[0],
        maxY + pop[1] + 4,
        maxZ + pop[2] + 2,
        W,
      );
      const badge = createLabelSprite(
        `${sw}" W × ${sh}" H × ${sd}" D`,
        'rgba(14, 116, 144, 0.94)',
        '#7dd3fc',
      );
      badge.position.copy(labelPos);
      group.add(badge);
    }
  }

  return group;
}

export function buildRulerMeasurementGroup(
  pointA: THREE.Vector3 | null,
  pointB: THREE.Vector3 | null,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ruler-measurement';

  if (pointA && !pointB) {
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, depthTest: false }),
    );
    marker.position.copy(pointA);
    marker.renderOrder = 22;
    group.add(marker);
    return group;
  }

  if (pointA && pointB) {
    const distIn = Number((pointA.distanceTo(pointB) / INCH_SCALE).toFixed(2));
    const label = `${distIn}" (${formatFeetInches(distIn)})`;
    group.add(buildDimensionLine(pointA, pointB, label, '#facc15'));
  }

  return group;
}
