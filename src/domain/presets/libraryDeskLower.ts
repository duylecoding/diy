import type { FastenerJoint, PartBlock } from '../types';

export function buildLowerParts(): {
  parts: PartBlock[];
  fasteners: FastenerJoint[];
} {
  const parts: PartBlock[] = [];
  const fasteners: FastenerJoint[] = [];

  // Phase 1: Back wall studs (16" OC along 126.5" wall, behind drywall z = -3.5..0)
  for (let i = 0; i < 8; i++) {
    const x = Math.min(125, 6.5 + i * 16);
    parts.push({
      id: `stud-${i}`,
      name: `Wall Stud #${i + 1} (${x}" from left)`,
      assemblyId: 'wall-framing',
      phase: 1,
      role: 'stud',
      materialLabel: '2×4 Wall Stud (behind drywall)',
      position: [x, 0, -3.5],
      size: [1.5, 139, 3.5],
      explodeOffset: [0, 0, -8],
    });
  }

  // Phase 1: Left & Right 2x6 Bases (x = 3.25..33.25 and x = 93.25..123.25)
  const baseConfigs = [
    { side: 'left', x0: 3.25, label: 'Left', plinthX: 0.75, returnX: 33.25 },
    { side: 'right', x0: 93.25, label: 'Right', plinthX: 93.25, returnX: 92.5 },
  ];

  for (const cfg of baseConfigs) {
    const asmId = `base-${cfg.side}`;
    // Front & back 30" 2x6 rails on edge (5.5" tall, 1.5" thick)
    parts.push(
      {
        id: `${asmId}-back-rail`,
        name: `${cfg.label} 2×6 Back Rail (30")`,
        assemblyId: asmId,
        phase: 1,
        role: 'framing',
        materialLabel: '2×6 Kiln-Dried SPF',
        position: [cfg.x0, 0, 0.75],
        size: [30, 5.5, 1.5],
        explodeOffset: [0, 0, -4],
      },
      {
        id: `${asmId}-front-rail`,
        name: `${cfg.label} 2×6 Front Rail (30")`,
        assemblyId: asmId,
        phase: 1,
        role: 'framing',
        materialLabel: '2×6 Kiln-Dried SPF',
        position: [cfg.x0, 0, 12.25],
        size: [30, 5.5, 1.5],
        explodeOffset: [0, 0, 6],
      },
    );

    // 3x 10" cross braces
    [0, 14.25, 28.5].forEach((dx, idx) => {
      parts.push({
        id: `${asmId}-brace-${idx}`,
        name: `${cfg.label} 2×6 Cross Brace #${idx + 1} (10")`,
        assemblyId: asmId,
        phase: 1,
        role: 'framing',
        materialLabel: '2×6 Kiln-Dried SPF',
        position: [cfg.x0 + dx, 0, 2.25],
        size: [1.5, 5.5, 10],
        explodeOffset: [(idx - 1) * 3, 2, 1],
      });
    });

    // 2.5" outer front corner 2x6 scrap block (backs up front trim bridging to side wall)
    parts.push({
      id: `${asmId}-corner-block`,
      name: `${cfg.label} 2.5" Outer Front Corner Scrap Block`,
      assemblyId: asmId,
      phase: 1,
      role: 'framing',
      materialLabel: '2×6 Kiln-Dried SPF (2.5" scrap block)',
      position: [cfg.side === 'left' ? 0.75 : 123.25, 0, 12.25],
      size: [2.5, 5.5, 1.5],
      explodeOffset: [cfg.side === 'left' ? -4 : 4, 0, 8],
    });

    // Baseboard plinths (5 5/8" tall)
    parts.push(
      {
        id: `${asmId}-plinth-front`,
        name: `${cfg.label} Front Baseboard Plinth (32.5")`,
        assemblyId: asmId,
        phase: 1,
        role: 'trim',
        materialLabel: '5 5/8" Primed Baseboard',
        position: [cfg.plinthX, 0, 13.75],
        size: [32.5, 5.625, 0.75],
        explodeOffset: [0, 0, 12],
      },
      {
        id: `${asmId}-plinth-return`,
        name: `${cfg.label} Kneehole Return Plinth (13.75")`,
        assemblyId: asmId,
        phase: 1,
        role: 'trim',
        materialLabel: '5 5/8" Primed Baseboard',
        position: [cfg.returnX, 0, 0.75],
        size: [0.75, 5.625, 13.75],
        explodeOffset: [cfg.side === 'left' ? 5 : -5, 0, 4],
      },
    );

    fasteners.push(
      {
        id: `fast-${asmId}-rails`,
        assemblyId: asmId,
        partId: `${asmId}-front-rail`,
        phase: 1,
        label: `${cfg.label} Base 2×6 Rail-to-Brace Screws`,
        screwTypeId: 'grk-r4-3',
        count: 12,
        lengthIn: 3.0,
        maxSafeDepthIn: 3.5,
        positions: [
          [cfg.x0 + 0.75, 1.5, 13.75],
          [cfg.x0 + 0.75, 4.0, 13.75],
          [cfg.x0 + 15, 2.75, 13.75],
          [cfg.x0 + 29.25, 1.5, 13.75],
          [cfg.x0 + 29.25, 4.0, 13.75],
        ],
        direction: [0, 0, -1],
        notes: 'Drive 2× 3" GRK T25 through rails into every brace end.',
      },
      {
        id: `fast-${asmId}-plinth`,
        assemblyId: asmId,
        partId: `${asmId}-plinth-front`,
        phase: 1,
        label: `${cfg.label} Baseboard Plinth Trim Screws`,
        screwTypeId: 'grk-trim-2',
        count: 9,
        lengthIn: 2.0,
        maxSafeDepthIn: 2.25,
        positions: [
          [cfg.x0 + 3, 2.8, 14.5],
          [cfg.x0 + 15, 2.8, 14.5],
          [cfg.x0 + 27, 2.8, 14.5],
        ],
        direction: [0, 0, -1],
      },
    );
  }

  // Phase 1: Rear Wall Ledger (120" wide, 26 1/8" to 29 5/8" H, 2.50" deep)
  parts.push(
    {
      id: 'ledger-2x4',
      name: 'Rear Wall Ledger 2×4 (120")',
      assemblyId: 'rear-ledger',
      phase: 1,
      role: 'framing',
      materialLabel: '2×4 Kiln-Dried SPF',
      position: [3.25, 26.125, 0],
      size: [120, 3.5, 1.5],
      explodeOffset: [0, 0, 4],
    },
    {
      id: 'ledger-1x4',
      name: 'Rear Ledger 1×4 Spacer Layer (120")',
      assemblyId: 'rear-ledger',
      phase: 1,
      role: 'trim',
      materialLabel: '1×4 Primed Pine + 1/4" Shim',
      position: [3.25, 26.125, 1.75],
      size: [120, 3.5, 0.75],
      explodeOffset: [0, 0, 9],
    },
  );
  fasteners.push({
    id: 'fast-ledger-studs',
    assemblyId: 'rear-ledger',
    partId: 'ledger-2x4',
    phase: 1,
    label: 'Rear Ledger into Wall Studs',
    screwTypeId: 'grk-r4-3',
    count: 14,
    lengthIn: 3.0,
    maxSafeDepthIn: 4.5,
    positions: [12, 28, 44, 60, 76, 92, 108].map((x) => [x, 27.8, 2.5]),
    direction: [0, 0, -1],
    notes: 'Anchor 2×4 ledger directly into marked wall studs.',
  });

  // Phase 1: Existing Kneehole Wall Outlet (49-7/8" from right wall = 76.625" from left)
  parts.push({
    id: 'wall-outlet-kneehole',
    name: 'Existing Wall Outlet (49-7/8" from Right Wall)',
    assemblyId: 'rear-ledger',
    phase: 1,
    role: 'hardware',
    colorHex: '#f8fafc',
    materialLabel: 'Existing Duplex Receptacle (kept open)',
    position: [75.125, 12.0, 0.05],
    size: [3.0, 4.5, 0.4],
    explodeOffset: [0, 0, 0],
    notes: 'Sits completely open inside the 60" kneehole for cable-tray power strip.',
  });

  // Phase 2: Left & Right Hampton Bay 30"W x 24"H x 12"D Shaker Cabinets
  for (const cfg of baseConfigs) {
    const asmId = `cab-${cfg.side}`;
    const x0 = cfg.x0;
    const y0 = 5.625;
    const z0 = 2.5;
    const isLeft = cfg.side === 'left';

    parts.push(
      {
        id: `${asmId}-left-side`,
        name: `${cfg.label} Cabinet Left Panel`,
        assemblyId: asmId,
        phase: 2,
        role: 'paint',
        materialLabel: 'Hampton Bay 30×24×12 Box',
        position: [x0, y0, z0],
        size: [0.75, 24, 11.25],
        explodeOffset: [-4, 0, 0],
      },
      {
        id: `${asmId}-right-side`,
        name: `${cfg.label} Cabinet Right Panel`,
        assemblyId: asmId,
        phase: 2,
        role: 'paint',
        materialLabel: 'Hampton Bay 30×24×12 Box',
        position: [x0 + 29.25, y0, z0],
        size: [0.75, 24, 11.25],
        explodeOffset: [4, 0, 0],
      },
      {
        id: `${asmId}-bottom`,
        name: `${cfg.label} Cabinet Floor & Mid Shelf`,
        assemblyId: asmId,
        phase: 2,
        role: 'paint',
        materialLabel: 'Hampton Bay 30×24×12 Box',
        position: [x0 + 0.75, y0, z0],
        size: [28.5, 0.75, 11.25],
        explodeOffset: [0, -3, 0],
      },
      {
        id: `${asmId}-shelf`,
        name: `${cfg.label} Cabinet Interior Shelf`,
        assemblyId: asmId,
        phase: 2,
        role: 'plywood_raw',
        materialLabel: 'Adjustable Shelf',
        position: [x0 + 0.75, y0 + 11.5, z0 + 0.5],
        size: [28.5, 0.75, 10.25],
        explodeOffset: [0, 0, 5],
      },
      {
        id: `${asmId}-top`,
        name: `${cfg.label} Cabinet Top Rim`,
        assemblyId: asmId,
        phase: 2,
        role: 'paint',
        materialLabel: 'Hampton Bay 30×24×12 Box',
        position: [x0 + 0.75, y0 + 23.25, z0],
        size: [28.5, 0.75, 11.25],
        explodeOffset: [0, 3, 0],
      },
      {
        id: `${asmId}-back`,
        name: `${cfg.label} Cabinet Back Panel`,
        assemblyId: asmId,
        phase: 2,
        role: 'back_panel',
        materialLabel: 'Cabinet Back + Hang Rail',
        position: [x0 + 0.75, y0 + 0.75, z0],
        size: [28.5, 22.5, 0.5],
        explodeOffset: [0, 0, -4],
      },
      {
        id: `${asmId}-door-l`,
        name: `${cfg.label} Shaker Door (Left)`,
        assemblyId: asmId,
        phase: 2,
        role: 'paint',
        materialLabel: 'Shaker Door (14.75" × 23.5")',
        position: [x0 + 0.125, y0 + 0.25, z0 + 11.25],
        size: [14.75, 23.5, 0.75],
        explodeOffset: [-3, 0, 10],
      },
      {
        id: `${asmId}-door-r`,
        name: `${cfg.label} Shaker Door (Right)`,
        assemblyId: asmId,
        phase: 2,
        role: 'paint',
        materialLabel: 'Shaker Door (14.75" × 23.5")',
        position: [x0 + 15.125, y0 + 0.25, z0 + 11.25],
        size: [14.75, 23.5, 0.75],
        explodeOffset: [3, 0, 10],
      },
      {
        id: `${asmId}-pull-l`,
        name: `${cfg.label} Cabinet Pull (Left)`,
        assemblyId: asmId,
        phase: 5,
        role: 'hardware',
        materialLabel: '5" Matte Black Pull',
        position: [x0 + 13.1, y0 + 15.5, z0 + 12.0],
        size: [0.5, 5.5, 1.1],
        explodeOffset: [-3, 0, 14],
      },
      {
        id: `${asmId}-pull-r`,
        name: `${cfg.label} Cabinet Pull (Right)`,
        assemblyId: asmId,
        phase: 5,
        role: 'hardware',
        materialLabel: '5" Matte Black Pull',
        position: [x0 + 16.4, y0 + 15.5, z0 + 12.0],
        size: [0.5, 5.5, 1.1],
        explodeOffset: [3, 0, 14],
      },
      // Outer painted birch top + front & rear spacers + 1x2 front lip (31 1/8" H, 15.75" D)
      {
        id: `${asmId}-spacer-rear`,
        name: `${cfg.label} 3/4" Birch Rear Under-Spacer (on Ledger)`,
        assemblyId: asmId,
        phase: 2,
        role: 'plywood_raw',
        materialLabel: '3/4" Birch Handy Panel Strip (28"×3")',
        position: [x0 + 1, 29.625, 0.25],
        size: [28, 0.75, 3],
        explodeOffset: [0, 5, -2],
      },
      {
        id: `${asmId}-spacer`,
        name: `${cfg.label} 3/4" Birch Front Under-Spacer`,
        assemblyId: asmId,
        phase: 2,
        role: 'plywood_raw',
        materialLabel: '3/4" Birch Handy Panel Strip (28"×3")',
        position: [x0 + 1, 29.625, 10.5],
        size: [28, 0.75, 3],
        explodeOffset: [0, 5, 0],
      },
      {
        id: `${asmId}-top-panel`,
        name: `${cfg.label} Painted Outer Cabinet Top (33.25"×15")`,
        assemblyId: asmId,
        phase: 2,
        role: 'paint',
        materialLabel: '3/4" Birch Sanded Plywood',
        position: [isLeft ? 0 : 93.25, 30.375, 0],
        size: [33.25, 0.75, 15.0],
        explodeOffset: [0, 8, 2],
      },
      {
        id: `${asmId}-front-lip`,
        name: `${cfg.label} 1×2 Front Edge Lip (33.25")`,
        assemblyId: asmId,
        phase: 2,
        role: 'trim',
        materialLabel: '1×2 Primed Poplar (1.5" tall)',
        position: [isLeft ? 0 : 93.25, 29.625, 15.0],
        size: [33.25, 1.5, 0.75],
        explodeOffset: [0, 8, 9],
      },
      // Lower 3.25" side filler + 22" 1x2 side-wall cleat
      {
        id: `${asmId}-filler-cleat`,
        name: `${cfg.label} Lower Side-Wall 1×2 Cleat (22")`,
        assemblyId: asmId,
        phase: 2,
        role: 'framing',
        materialLabel: '1×2 Primed Poplar (22" wall cleat)',
        position: [isLeft ? 0 : 125.75, y0 + 1, 12.25],
        size: [0.75, 22, 1.5],
        explodeOffset: [isLeft ? -4 : 4, 0, 2],
      },
      {
        id: `${asmId}-filler`,
        name: `${cfg.label} Lower Side Filler (3.25"×24")`,
        assemblyId: asmId,
        phase: 2,
        role: 'trim',
        materialLabel: '1×4 Primed Pine ripped to 3.25"',
        position: [isLeft ? 0 : 123.25, y0, 13.75],
        size: [3.25, 24, 0.75],
        explodeOffset: [isLeft ? -6 : 6, 0, 6],
      },
    );

    fasteners.push(
      {
        id: `fast-${asmId}-wall`,
        assemblyId: asmId,
        partId: `${asmId}-back`,
        phase: 2,
        label: `${cfg.label} Cabinet to Rear Ledger`,
        screwTypeId: 'grk-cab-2.5',
        count: 6,
        lengthIn: 2.5,
        maxSafeDepthIn: 3.0,
        positions: [
          [x0 + 5, 27.5, 3.0],
          [x0 + 15, 27.5, 3.0],
          [x0 + 25, 27.5, 3.0],
        ],
        direction: [0, 0, -1],
      },
      {
        id: `fast-${asmId}-lip`,
        assemblyId: asmId,
        partId: `${asmId}-front-lip`,
        phase: 2,
        label: `${cfg.label} 1×2 Front Lip Trim Screws`,
        screwTypeId: 'grk-trim-2',
        count: 6,
        lengthIn: 2.0,
        maxSafeDepthIn: 2.25,
        positions: [
          [(isLeft ? 0 : 93.25) + 5, 30.375, 15.75],
          [(isLeft ? 0 : 93.25) + 16.5, 30.375, 15.75],
          [(isLeft ? 0 : 93.25) + 28, 30.375, 15.75],
        ],
        direction: [0, 0, -1],
      },
    );
  }

  // Phase 2: Center 60" Seamless Walnut Desk + Hinged Rear Cable Flap + Apron
  parts.push(
    {
      id: 'desk-apron',
      name: '60" Under-Desk 2×4 Front Apron',
      assemblyId: 'walnut-desk',
      phase: 2,
      role: 'framing',
      materialLabel: '2×4 Kiln-Dried SPF',
      position: [33.25, 26.125, 12.25],
      size: [60, 3.5, 1.5],
      explodeOffset: [0, -5, 4],
    },
    {
      id: 'desk-cleat-l',
      name: 'Left Inner Desk Cleat (10")',
      assemblyId: 'walnut-desk',
      phase: 2,
      role: 'framing',
      materialLabel: '2×4 Kiln-Dried SPF',
      position: [33.25, 26.125, 2.5],
      size: [1.5, 3.5, 10],
      explodeOffset: [-4, -4, 0],
    },
    {
      id: 'desk-cleat-r',
      name: 'Right Inner Desk Cleat (10")',
      assemblyId: 'walnut-desk',
      phase: 2,
      role: 'framing',
      materialLabel: '2×4 Kiln-Dried SPF',
      position: [91.75, 26.125, 2.5],
      size: [1.5, 3.5, 10],
      explodeOffset: [4, -4, 0],
    },
    {
      id: 'desk-cable-tray',
      name: 'Under-Desk Cable Management Tray',
      assemblyId: 'walnut-desk',
      phase: 2,
      role: 'hardware',
      materialLabel: 'Matte Black Steel Tray',
      position: [43.25, 23.5, 0.75],
      size: [40, 2.5, 4.0],
      explodeOffset: [0, -8, -2],
    },
    {
      id: 'desk-walnut-main',
      name: '60" × 14.00" Main Walnut Desktop (+2" Jut-Out)',
      assemblyId: 'walnut-desk',
      phase: 2,
      role: 'wood',
      materialLabel: '1.5" Walnut Butcher Block',
      position: [33.25, 29.625, 3.75],
      size: [60, 1.5, 14.0],
      explodeOffset: [0, 5, 8],
      notes: 'Protrudes 2.00" forward of outer ledges to 17.75" total depth.',
    },
    {
      id: 'desk-walnut-flap',
      name: '60" × 3.25" Hinged Rear Cable Flap',
      assemblyId: 'walnut-desk',
      phase: 2,
      role: 'wood',
      materialLabel: '1.5" Walnut Butcher Block',
      position: [33.25, 29.625, 0.5],
      size: [60, 1.5, 3.25],
      explodeOffset: [0, 10, -2],
      notes: 'Leaves 0.50" finger & cord gap along back wall.',
    },
    {
      id: 'desk-piano-hinge',
      name: '60" Matte-Black Continuous Piano Hinge',
      assemblyId: 'walnut-desk',
      phase: 2,
      role: 'hardware',
      materialLabel: '1.5" Open Width Piano Hinge',
      position: [33.75, 31.125, 3.6],
      size: [59, 0.2, 0.3],
      explodeOffset: [0, 12, 3],
    },
  );

  fasteners.push(
    {
      id: 'fast-desk-apron-ends',
      assemblyId: 'walnut-desk',
      partId: 'desk-apron',
      phase: 2,
      label: '60" Apron into Lower Cabinet Sides',
      screwTypeId: 'grk-r4-3',
      count: 4,
      lengthIn: 3.0,
      maxSafeDepthIn: 3.5,
      positions: [
        [33.25, 27.1, 13.0],
        [33.25, 28.6, 13.0],
        [93.25, 27.1, 13.0],
        [93.25, 28.6, 13.0],
      ],
      direction: [1, 0, 0],
    },
    {
      id: 'fast-desk-desktop',
      assemblyId: 'walnut-desk',
      partId: 'desk-walnut-main',
      phase: 2,
      label: 'Upward Desktop Anchor Screws (Apron → Walnut)',
      screwTypeId: 'grk-cab-2.5',
      count: 8,
      lengthIn: 2.5,
      maxSafeDepthIn: 2.75,
      positions: [40, 52, 64, 76, 86].map((x) => [x, 29.625, 13.0]),
      direction: [0, 1, 0],
      notes: 'Fasten upward from apron/cleats into bottom of 1.5" walnut.',
    },
  );

  return { parts, fasteners };
}
