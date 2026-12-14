import * as THREE from 'three';
import type { FurnitureItem } from '../domain/types';
import { createLabelSprite } from './dimensionBuilder';
import { INCH_SCALE } from './roomBuilder';

function makeBlock(
  wIn: number,
  hIn: number,
  dIn: number,
  xIn: number,
  yIn: number,
  zIn: number,
  colorHex: string,
  isSelected: boolean,
): THREE.Group {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(
    wIn * INCH_SCALE,
    hIn * INCH_SCALE,
    dIn * INCH_SCALE,
  );
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.78,
    metalness: 0.06,
    emissive: isSelected ? new THREE.Color(0x38bdf8) : new THREE.Color(0x000000),
    emissiveIntensity: isSelected ? 0.25 : 0,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({
      color: isSelected ? 0x38bdf8 : 0x0f172a,
      transparent: true,
      opacity: isSelected ? 0.95 : 0.45,
    }),
  );
  g.add(edges);
  g.position.set(xIn * INCH_SCALE, yIn * INCH_SCALE, zIn * INCH_SCALE);
  return g;
}

export function buildFurnitureGroup(
  items: FurnitureItem[],
  projectWidthIn: number,
  showDimensions: boolean,
  selectedFurnitureId: string | null = null,
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'room-furniture';

  for (const item of items) {
    const group = new THREE.Group();
    const [w, h, d] = item.size;
    const c = item.colorHex;
    const isSel = item.id === selectedFurnitureId;

    switch (item.kind) {
      case 'chair': {
        group.add(makeBlock(w * 0.75, 2, d * 0.75, 0, 1, 0, '#1e293b', isSel));
        group.add(makeBlock(3, 15, 3, 0, 9.5, 0, '#334155', isSel));
        group.add(makeBlock(w, 3, d * 0.85, 0, 18.5, 0, c, isSel));
        group.add(
          makeBlock(
            w * 0.9,
            h - 19,
            3,
            0,
            19 + (h - 19) / 2,
            -d * 0.36,
            c,
            isSel,
          ),
        );
        break;
      }
      case 'chaise-lounger': {
        // Plush channeled cream lounger under window
        group.add(makeBlock(w, 12, d, 0, 6, 0, c, isSel));
        group.add(makeBlock(w, 18, 9, 0, 21, -d / 2 + 4.5, c, isSel));
        // Channel cushion ridges
        for (let i = -2; i <= 2; i++) {
          group.add(
            makeBlock(w * 0.16, 2, d - 10, i * (w * 0.19), 13, 4, c, isSel),
          );
        }
        break;
      }
      case 'ottoman-bench': {
        // Cognac leather storage bench along left wall
        group.add(makeBlock(w - 2, 14, d - 2, 0, 7, 0, c, isSel));
        group.add(makeBlock(w, 4, d, 0, 16, 0, c, isSel));
        break;
      }
      case 'floor-lamp': {
        // Matte-black base, arched pole, and warm rattan drum shade
        group.add(makeBlock(12, 1.5, 12, 0, 0.75, -6, '#18181b', isSel));
        group.add(makeBlock(1.5, h - 10, 1.5, 0, (h - 10) / 2, -6, '#18181b', isSel));
        group.add(makeBlock(1.5, 1.5, 16, 0, h - 10, 1, '#18181b', isSel));
        group.add(makeBlock(16, 11, 16, 0, h - 15.5, 7, c, isSel));
        const glow = new THREE.PointLight(0xffcf87, 0.65, 5.5);
        glow.position.set(0, (h - 16) * INCH_SCALE, 7 * INCH_SCALE);
        group.add(glow);
        break;
      }
      case 'display-cabinet': {
        // Tall 2-door glass display cabinet (IKEA-style)
        group.add(makeBlock(w, h, d - 1, 0, h / 2, -0.5, c, isSel));
        // 2 glass door panels on front
        const glassMat = new THREE.MeshStandardMaterial({
          color: 0xdbeafe,
          roughness: 0.2,
          transparent: true,
          opacity: 0.35,
        });
        const glassL = new THREE.Mesh(
          new THREE.BoxGeometry((w * 0.43) * INCH_SCALE, (h - 8) * INCH_SCALE, 0.04),
          glassMat,
        );
        glassL.position.set((-w * 0.24) * INCH_SCALE, (h / 2) * INCH_SCALE, (d / 2) * INCH_SCALE);
        const glassR = glassL.clone();
        glassR.position.x = (w * 0.24) * INCH_SCALE;
        group.add(glassL, glassR);
        break;
      }
      case 'queen-bed':
      case 'king-bed': {
        group.add(makeBlock(w, 10, d, 0, 5, 0, '#5c4033', isSel));
        group.add(makeBlock(w, 42, 3, 0, 21, -d / 2 + 1.5, '#5c4033', isSel));
        group.add(makeBlock(w - 2, 11, d - 4, 0, 15.5, 1.5, c, isSel));
        group.add(
          makeBlock(w * 0.38, 4.5, 16, -w * 0.23, 23, -d / 2 + 12, '#e2e8f0', isSel),
        );
        group.add(
          makeBlock(w * 0.38, 4.5, 16, w * 0.23, 23, -d / 2 + 12, '#e2e8f0', isSel),
        );
        break;
      }
      case 'sofa':
      case 'armchair': {
        group.add(makeBlock(w, 14, d, 0, 7, 0, c, isSel));
        group.add(
          makeBlock(w, h - 14, 7, 0, 14 + (h - 14) / 2, -d / 2 + 3.5, c, isSel),
        );
        group.add(makeBlock(6, 22, d, -w / 2 + 3, 11, 0, c, isSel));
        group.add(makeBlock(6, 22, d, w / 2 - 3, 11, 0, c, isSel));
        break;
      }
      case 'coffee-table':
      case 'side-table': {
        group.add(makeBlock(w, 2, d, 0, h - 1, 0, c, isSel));
        const legH = h - 2;
        const lx = w / 2 - 2;
        const lz = d / 2 - 2;
        group.add(makeBlock(2, legH, 2, -lx, legH / 2, -lz, '#1e293b', isSel));
        group.add(makeBlock(2, legH, 2, lx, legH / 2, -lz, '#1e293b', isSel));
        group.add(makeBlock(2, legH, 2, -lx, legH / 2, lz, '#1e293b', isSel));
        group.add(makeBlock(2, legH, 2, lx, legH / 2, lz, '#1e293b', isSel));
        break;
      }
      case 'rug': {
        group.add(makeBlock(w, Math.max(0.4, h), d, 0, 0.25, 0, c, isSel));
        break;
      }
      case 'pool-lounger': {
        // Sleek poolside chaise lounger (dark charcoal frame + white cushion + reclined back)
        group.add(makeBlock(w, 2, d, 0, 10, 0, '#27272a', isSel));
        group.add(makeBlock(2, 10, 2, -w / 2 + 2, 5, -d / 2 + 4, '#27272a', isSel));
        group.add(makeBlock(2, 10, 2, w / 2 - 2, 5, -d / 2 + 4, '#27272a', isSel));
        group.add(makeBlock(2, 10, 2, -w / 2 + 2, 5, d / 2 - 4, '#27272a', isSel));
        group.add(makeBlock(2, 10, 2, w / 2 - 2, 5, d / 2 - 4, '#27272a', isSel));
        // Flat leg cushion
        group.add(makeBlock(w - 2, 4, d * 0.62, 0, 13, d * 0.18, c, isSel));
        // Angled backrest
        const back = makeBlock(w - 2, 4, d * 0.36, 0, 20, -d * 0.28, c, isSel);
        back.rotation.x = 0.55;
        group.add(back);
        break;
      }
      case 'patio-dining-set': {
        // Outdoor dining table + 4 chairs
        group.add(makeBlock(w, 2.5, d, 0, h - 1.25, 0, c, isSel));
        const lx = w / 2 - 4;
        const lz = d / 2 - 4;
        group.add(makeBlock(3, h - 2.5, 3, -lx, (h - 2.5) / 2, -lz, '#1f2937', isSel));
        group.add(makeBlock(3, h - 2.5, 3, lx, (h - 2.5) / 2, -lz, '#1f2937', isSel));
        group.add(makeBlock(3, h - 2.5, 3, -lx, (h - 2.5) / 2, lz, '#1f2937', isSel));
        group.add(makeBlock(3, h - 2.5, 3, lx, (h - 2.5) / 2, lz, '#1f2937', isSel));
        // 4 chairs tucked along long sides
        const chairOffsets: [number, number][] = [
          [-w * 0.24, -d / 2 - 9],
          [w * 0.24, -d / 2 - 9],
          [-w * 0.24, d / 2 + 9],
          [w * 0.24, d / 2 + 9],
        ];
        for (const [cx, cz] of chairOffsets) {
          group.add(makeBlock(18, 2.5, 18, cx, 17, cz, '#4b5563', isSel));
          group.add(makeBlock(16, 16, 2, cx, 9, cz, '#1f2937', isSel));
          const backZ = cz < 0 ? cz - 8 : cz + 8;
          group.add(makeBlock(18, 15, 2.5, cx, 25, backZ, '#4b5563', isSel));
        }
        break;
      }
      case 'planter-pot': {
        // Tall modern white planter + blue-green Whale's Tongue Agave rosette
        const potH = h * 0.65;
        group.add(makeBlock(w, potH, d, 0, potH / 2, 0, c, isSel));
        group.add(makeBlock(w - 3, 2, d - 3, 0, potH + 1, 0, '#4a2e1b', isSel));
        // Agave leaves (crisp sculptural rosette)
        const agaveColor = '#5b8a82';
        for (let i = 0; i < 6; i++) {
          const leaf = makeBlock(4, h * 0.42, 2.5, 0, potH + h * 0.18, 0, agaveColor, isSel);
          leaf.rotation.y = (i * Math.PI) / 3;
          leaf.rotation.z = 0.42;
          group.add(leaf);
        }
        break;
      }
      case 'fire-pit': {
        group.add(makeBlock(w, h, d, 0, h / 2, 0, c, isSel));
        group.add(makeBlock(w * 0.55, 2, d * 0.55, 0, h + 0.5, 0, '#f97316', isSel));
        break;
      }
    }

    // Crisp glowing floor selection box when selected
    if (isSel) {
      const selOutline = new THREE.LineSegments(
        new THREE.EdgesGeometry(
          new THREE.BoxGeometry(
            (w + 3) * INCH_SCALE,
            0.05,
            (d + 3) * INCH_SCALE,
          ),
        ),
        new THREE.LineBasicMaterial({ color: 0x38bdf8 }),
      );
      selOutline.position.set(0, 0.03, 0);
      group.add(selOutline);
    }

    if (showDimensions) {
      const sprite = createLabelSprite(
        `${item.name} (${w}"×${d}")`,
        'rgba(15, 23, 42, 0.86)',
        '#94a3b8',
      );
      sprite.position.set(0, (h + 6) * INCH_SCALE, 0);
      group.add(sprite);
    }

    group.position.set(
      (item.xIn - projectWidthIn / 2) * INCH_SCALE,
      0,
      item.zIn * INCH_SCALE,
    );
    group.rotation.y = (item.rotationDeg * Math.PI) / 180;
    group.traverse((obj) => {
      obj.userData = { ...obj.userData, furnitureId: item.id };
    });
    root.add(group);
  }

  return root;
}
