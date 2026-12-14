import type { PartBlock } from '../types';

export function buildBackyardLandscape(): PartBlock[] {
  const parts: PartBlock[] = [];

  // ── 10 × 30-Gallon Taylor Junipers along the Tan Stone Retaining Wall ──
  parts.push({
    id: 'juniper-mulch-bed',
    name: 'Retaining Wall Mulch Bed (Valve 10 Drip)',
    assemblyId: 'taylor-junipers',
    phase: 3,
    role: 'mulch',
    colorHex: '#4a2e1b',
    materialLabel: 'Dark Hardwood Mulch + Drip Rings',
    position: [18, 0, 106],
    size: [54, 2, 444],
    explodeOffset: [-8, 0, 0],
  });

  for (let i = 0; i < 10; i++) {
    const jz = 118 + i * 44; // ~44–48" O.C. from equipment pad to waterfall corner
    parts.push({
      id: `juniper-${i + 1}`,
      name: `Taylor Juniper #${i + 1} (30-Gal)`,
      assemblyId: 'taylor-junipers',
      phase: 3,
      role: 'foliage',
      shape: 'cone',
      colorHex: i % 2 === 0 ? '#3c6b52' : '#35614a',
      materialLabel: 'Juniperus virginiana "Taylor" (~9.5 ft)',
      position: [32, 2, jz],
      size: [28, 112, 28],
      explodeOffset: [-10, 12, 0],
      notes: 'Set 2.5–3 ft off stone wall; stake 6–12 mo; Valve 10 drip ring.',
    });
  }

  // ── Outer Raised Pool Wall Mow-Strip Bed + 10 Red Yuccas + 9 Bollards ──
  parts.push(
    {
      id: 'pool-bed-mulch',
      name: 'Outer Pool Wall Mulch Bed (60\' × 3.5\')',
      assemblyId: 'poolside-beds',
      phase: 3,
      role: 'mulch',
      colorHex: '#4d301d',
      materialLabel: 'Dark Hardwood Mulch + Valve 14 Drip',
      position: [92, 0, 560],
      size: [728, 2, 42],
      explodeOffset: [0, 0, 14],
    },
    {
      id: 'pool-bed-mowstrip-front',
      name: 'Concrete Mow Strip (Front ~62 LF)',
      assemblyId: 'poolside-beds',
      phase: 3,
      role: 'concrete',
      colorHex: '#d9d6cf',
      materialLabel: 'Light-Grey Concrete Mow Strip (blocks TifTuf)',
      position: [86, 0, 602],
      size: [740, 3, 6],
      explodeOffset: [0, 0, 18],
    },
    {
      id: 'pool-bed-mowstrip-left',
      name: 'Concrete Mow Strip (Left Return)',
      assemblyId: 'poolside-beds',
      phase: 3,
      role: 'concrete',
      colorHex: '#d9d6cf',
      materialLabel: 'Concrete Mow Strip',
      position: [86, 0, 560],
      size: [6, 3, 42],
      explodeOffset: [-4, 0, 16],
    },
    {
      id: 'pool-bed-mowstrip-right',
      name: 'Concrete Mow Strip (Right Return)',
      assemblyId: 'poolside-beds',
      phase: 3,
      role: 'concrete',
      colorHex: '#d9d6cf',
      materialLabel: 'Concrete Mow Strip',
      position: [820, 0, 560],
      size: [6, 3, 42],
      explodeOffset: [4, 0, 16],
    },
  );

  // 10 × 'Brakelights' Red Yucca (foliage clump + coral-red flower spike)
  for (let i = 0; i < 10; i++) {
    const yx = 114 + i * 72;
    parts.push(
      {
        id: `red-yucca-base-${i + 1}`,
        name: `'Brakelights' Red Yucca #${i + 1}`,
        assemblyId: 'poolside-beds',
        phase: 3,
        role: 'foliage',
        shape: 'cone',
        colorHex: '#3f7038',
        materialLabel: 'Zero-Shed Red Yucca (3–5 gal)',
        position: [yx, 2, 570],
        size: [22, 20, 22],
        explodeOffset: [0, 6, 16],
      },
      {
        id: `red-yucca-bloom-${i + 1}`,
        name: `Red Yucca Flower Stalk #${i + 1}`,
        assemblyId: 'poolside-beds',
        phase: 3,
        role: 'foliage',
        shape: 'cylinder',
        colorHex: '#dc4f49',
        materialLabel: 'Coral-Red Yucca Spike',
        position: [yx + 9, 18, 579],
        size: [4, 18, 4],
        explodeOffset: [0, 10, 16],
      },
    );
  }

  // 9 × Low-Voltage 12V Bollard Lights along outer pool-wall bed
  for (let i = 0; i < 9; i++) {
    const bx = 158 + i * 72;
    parts.push(
      {
        id: `bollard-post-${i + 1}`,
        name: `12V Landscape Bollard #${i + 1}`,
        assemblyId: 'landscape-lighting',
        phase: 3,
        role: 'hardware',
        colorHex: '#1f2328',
        materialLabel: 'Matte Black 12V Bollard',
        position: [bx, 2, 588],
        size: [4, 16, 4],
        explodeOffset: [0, 8, 18],
      },
      {
        id: `bollard-lamp-${i + 1}`,
        name: `12V Bollard Warm LED #${i + 1}`,
        assemblyId: 'landscape-lighting',
        phase: 3,
        role: 'light_fixture',
        colorHex: '#fde68a',
        materialLabel: '2700K Warm LED Emitter',
        position: [bx + 0.5, 18, 588.5],
        size: [3, 3, 3],
        explodeOffset: [0, 10, 18],
      },
    );
  }

  // ── House Foundation Bed + 6 × Dwarf Yaupon Holly ──
  parts.push({
    id: 'house-bed-mulch',
    name: 'House Foundation Bed (Valve 14 Drip)',
    assemblyId: 'poolside-beds',
    phase: 3,
    role: 'mulch',
    colorHex: '#4a2e1b',
    materialLabel: 'Dark Hardwood Mulch Bed',
    position: [430, 6, 212],
    size: [190, 2, 34],
    explodeOffset: [0, 4, 0],
  });

  for (let i = 0; i < 6; i++) {
    const hx = 438 + i * 30;
    parts.push({
      id: `yaupon-holly-${i + 1}`,
      name: `Dwarf Yaupon Holly #${i + 1}`,
      assemblyId: 'poolside-beds',
      phase: 3,
      role: 'foliage',
      shape: 'cylinder',
      colorHex: '#2f5f29',
      materialLabel: 'Compact Evergreen Shrub (3–5 gal)',
      position: [hx, 8, 218],
      size: [22, 24, 22],
      explodeOffset: [0, 8, 4],
    });
  }

  // ── Behind-Pergola Tan Pea Gravel Bed + 5 × Dwarf Palmettos ──
  parts.push({
    id: 'pergola-gravel-bed',
    name: 'Behind-Pergola Tan Pea Gravel Border',
    assemblyId: 'pergola-gravel',
    phase: 3,
    role: 'gravel',
    colorHex: '#cbb896',
    materialLabel: 'Tan Pea / River Gravel (1–2 cu yds)',
    position: [824, 0, 200],
    size: [118, 2, 310],
    explodeOffset: [12, 0, 0],
  });

  for (let i = 0; i < 5; i++) {
    const pz = 224 + i * 56;
    parts.push({
      id: `dwarf-palmetto-${i + 1}`,
      name: `Dwarf Palmetto #${i + 1} (Sabal minor)`,
      assemblyId: 'pergola-gravel',
      phase: 3,
      role: 'foliage',
      shape: 'cone',
      colorHex: '#336b32',
      materialLabel: 'Thornless TX Native Fan Palm (3–5 gal)',
      position: [864, 2, pz],
      size: [36, 38, 36],
      explodeOffset: [14, 8, 0],
    });
  }

  return parts;
}
