import type { FastenerJoint, PartBlock } from '../types';

export function buildUpperParts(): {
  parts: PartBlock[];
  fasteners: FastenerJoint[];
} {
  const parts: PartBlock[] = [];
  const fasteners: FastenerJoint[] = [];

  const yDeskTop = 31.125;

  // Phase 3: Left & Right 96" Outer Bookcases (x = 3.25..33.25 and 93.25..123.25)
  const outerBays = [
    { side: 'left', x0: 3.25, label: 'Left' },
    { side: 'right', x0: 93.25, label: 'Right' },
  ];

  for (const bay of outerBays) {
    const asmId = `bookcase-${bay.side}`;
    parts.push(
      {
        id: `${asmId}-side-l`,
        name: `${bay.label} Bookcase Left Side (96")`,
        assemblyId: asmId,
        phase: 3,
        role: 'paint',
        materialLabel: '3/4" Birch Plywood (11"×96")',
        position: [bay.x0, yDeskTop, 0.25],
        size: [0.75, 96, 11],
        explodeOffset: [-5, 0, 0],
      },
      {
        id: `${asmId}-side-r`,
        name: `${bay.label} Bookcase Right Side (96")`,
        assemblyId: asmId,
        phase: 3,
        role: 'paint',
        materialLabel: '3/4" Birch Plywood (11"×96")',
        position: [bay.x0 + 29.25, yDeskTop, 0.25],
        size: [0.75, 96, 11],
        explodeOffset: [5, 0, 0],
      },
      {
        id: `${asmId}-back`,
        name: `${bay.label} Bookcase 1/4" Back (30"×96")`,
        assemblyId: asmId,
        phase: 3,
        role: 'back_panel',
        materialLabel: '1/4" Birch Plywood (2 stacked 30×48)',
        position: [bay.x0, yDeskTop, 0],
        size: [30, 96, 0.25],
        explodeOffset: [0, 0, -6],
      },
    );

    // 6 shelves at 15.25", 31.25", 47.25", 63.25", 79.25", 95.25"
    const shelfOffsets = [15.25, 31.25, 47.25, 63.25, 79.25, 95.25];
    shelfOffsets.forEach((dy, idx) => {
      parts.push({
        id: `${asmId}-shelf-${idx}`,
        name:
          idx === 5
            ? `${bay.label} Bookcase Top Cap (28.5")`
            : `${bay.label} Bookcase Shelf #${idx + 1} (28.5")`,
        assemblyId: asmId,
        phase: 3,
        role: 'paint',
        materialLabel: '3/4" Birch Plywood + Edge Banding',
        position: [bay.x0 + 0.75, yDeskTop + dy, 0.25],
        size: [28.5, 0.75, 11],
        explodeOffset: [0, (idx - 2.5) * 1.4, 4 + idx * 0.5],
      });
    });

    // 2 internal wall-anchor cleats
    [43.75, 91.75].forEach((dy, idx) => {
      parts.push({
        id: `${asmId}-cleat-${idx}`,
        name: `${bay.label} Internal Wall Cleat #${idx + 1}`,
        assemblyId: asmId,
        phase: 3,
        role: 'plywood_raw',
        materialLabel: '3/4" Birch Cleat (28.5"×3.5")',
        position: [bay.x0 + 0.75, yDeskTop + dy, 0.25],
        size: [28.5, 3.5, 0.75],
        explodeOffset: [0, 0, -3],
      });
    });

    fasteners.push(
      {
        id: `fast-${asmId}-shelves`,
        assemblyId: asmId,
        partId: `${asmId}-side-l`,
        phase: 3,
        label: `${bay.label} Bookcase Shelf End Screws (3 per side)`,
        screwTypeId: 'grk-trim-2',
        count: 36,
        lengthIn: 2.0,
        maxSafeDepthIn: 2.5,
        positions: [15.6, 47.6, 79.6, 95.6].map((dy) => [
          bay.x0,
          yDeskTop + dy,
          5.75,
        ]),
        direction: [1, 0, 0],
      },
      {
        id: `fast-${asmId}-wall`,
        assemblyId: asmId,
        partId: `${asmId}-cleat-0`,
        phase: 3,
        label: `${bay.label} Bookcase Wall-Stud Anchor Screws`,
        screwTypeId: 'grk-cab-2.5',
        count: 6,
        lengthIn: 2.5,
        maxSafeDepthIn: 3.5,
        positions: [
          [bay.x0 + 8, yDeskTop + 45.5, 1.0],
          [bay.x0 + 22, yDeskTop + 45.5, 1.0],
          [bay.x0 + 8, yDeskTop + 93.5, 1.0],
          [bay.x0 + 22, yDeskTop + 93.5, 1.0],
        ],
        direction: [0, 0, -1],
      },
    );
  }

  // Phase 3: Desk Alcove 1/4" Back + 60" Double-Thick Bridge + 2 Upper 48" Center Boxes
  const yBridge = yDeskTop + 46.5; // 77.625"
  const yCenterBoxes = yBridge + 1.5; // 79.125"

  parts.push(
    {
      id: 'alcove-back',
      name: '60" Desk Alcove Back Panels (2× 30"×46.5")',
      assemblyId: 'center-bridge',
      phase: 3,
      role: 'back_panel',
      materialLabel: '1/4" Birch Plywood (Painted Storm Cloud)',
      position: [33.25, yDeskTop, 0],
      size: [60, 46.5, 0.25],
      explodeOffset: [0, 0, -6],
    },
    {
      id: 'bridge-beam-bottom',
      name: '60" Bridge Beam — Lower Ply (3/4")',
      assemblyId: 'center-bridge',
      phase: 3,
      role: 'paint',
      materialLabel: '3/4" Birch Plywood (60"×11")',
      position: [33.25, yBridge, 0.25],
      size: [60, 0.75, 11],
      explodeOffset: [0, -4, 4],
    },
    {
      id: 'bridge-beam-top',
      name: '60" Bridge Beam — Upper Ply (3/4")',
      assemblyId: 'center-bridge',
      phase: 3,
      role: 'paint',
      materialLabel: '3/4" Birch Plywood (60"×11")',
      position: [33.25, yBridge + 0.75, 0.25],
      size: [60, 0.75, 11],
      explodeOffset: [0, -2, 6],
    },
  );

  // Two 30" x 48" upper center boxes
  [33.25, 63.25].forEach((x0, boxIdx) => {
    const label = boxIdx === 0 ? 'Center-Left' : 'Center-Right';
    parts.push(
      {
        id: `upper-center-${boxIdx}-side-l`,
        name: `${label} 48" Box Left Side`,
        assemblyId: 'center-bridge',
        phase: 3,
        role: 'paint',
        materialLabel: '3/4" Birch Plywood (11"×48")',
        position: [x0, yCenterBoxes, 0.25],
        size: [0.75, 48, 11],
        explodeOffset: [boxIdx === 0 ? -4 : 2, 2, 0],
      },
      {
        id: `upper-center-${boxIdx}-side-r`,
        name: `${label} 48" Box Right Side`,
        assemblyId: 'center-bridge',
        phase: 3,
        role: 'paint',
        materialLabel: '3/4" Birch Plywood (11"×48")',
        position: [x0 + 29.25, yCenterBoxes, 0.25],
        size: [0.75, 48, 11],
        explodeOffset: [boxIdx === 0 ? -2 : 4, 2, 0],
      },
      {
        id: `upper-center-${boxIdx}-back`,
        name: `${label} 48" Box 1/4" Back`,
        assemblyId: 'center-bridge',
        phase: 3,
        role: 'back_panel',
        materialLabel: '1/4" Birch Plywood (30"×48")',
        position: [x0, yCenterBoxes, 0],
        size: [30, 48, 0.25],
        explodeOffset: [0, 2, -6],
      },
    );

    [15.25, 31.25, 47.25].forEach((dy, sIdx) => {
      parts.push({
        id: `upper-center-${boxIdx}-shelf-${sIdx}`,
        name: `${label} Shelf #${sIdx + 1} (28.5")`,
        assemblyId: 'center-bridge',
        phase: 3,
        role: 'paint',
        materialLabel: '3/4" Birch Plywood + Edge Banding',
        position: [x0 + 0.75, yCenterBoxes + dy, 0.25],
        size: [28.5, 0.75, 11],
        explodeOffset: [boxIdx === 0 ? -2 : 2, 3 + sIdx * 2, 5],
      });
    });

    // 2 internal wall-anchor cleats per upper center box (Step 3.6)
    [11.75, 43.75].forEach((dy, cIdx) => {
      parts.push({
        id: `upper-center-${boxIdx}-cleat-${cIdx}`,
        name: `${label} Internal Wall Cleat #${cIdx + 1}`,
        assemblyId: 'center-bridge',
        phase: 3,
        role: 'plywood_raw',
        materialLabel: '3/4" Birch Cleat (28.5"×3.5")',
        position: [x0 + 0.75, yCenterBoxes + dy, 0.25],
        size: [28.5, 3.5, 0.75],
        explodeOffset: [0, 2, -3],
      });
    });
  });

  fasteners.push(
    {
      id: 'fast-bridge-lamination',
      assemblyId: 'center-bridge',
      partId: 'bridge-beam-bottom',
      phase: 3,
      label: 'Double-Thick Bridge Lamination Screws',
      screwTypeId: 'grk-pan-1.25',
      count: 14,
      lengthIn: 1.25,
      maxSafeDepthIn: 1.5,
      positions: [40, 52, 64, 76, 86].map((x) => [x, yBridge, 5.75]),
      direction: [0, 1, 0],
      notes: '1¼" GRK T15 every 8" joining the two 3/4" bridge panels.',
    },
    {
      id: 'fast-bridge-side-tie',
      assemblyId: 'center-bridge',
      partId: 'upper-center-0-side-l',
      phase: 3,
      label: 'Bridge Side-Tie Screws into Outer Bookcases',
      screwTypeId: 'grk-pan-1.25',
      count: 12,
      lengthIn: 1.25,
      maxSafeDepthIn: 1.5,
      positions: [
        [33.25, yCenterBoxes + 10, 5.75],
        [33.25, yCenterBoxes + 36, 5.75],
        [93.25, yCenterBoxes + 10, 5.75],
        [93.25, yCenterBoxes + 36, 5.75],
      ],
      direction: [-1, 0, 0],
    },
    {
      id: 'fast-upper-center-wall',
      assemblyId: 'center-bridge',
      partId: 'upper-center-0-cleat-0',
      phase: 3,
      label: 'Upper Center Boxes Wall-Stud Anchor Screws',
      screwTypeId: 'grk-cab-2.5',
      count: 8,
      lengthIn: 2.5,
      maxSafeDepthIn: 3.5,
      positions: [
        [41, yCenterBoxes + 13.5, 1.0],
        [55, yCenterBoxes + 45.5, 1.0],
        [71, yCenterBoxes + 13.5, 1.0],
        [85, yCenterBoxes + 45.5, 1.0],
      ],
      direction: [0, 0, -1],
      notes: 'Drive 4 × 2½" T15 per upper center box through inside cleats into wall studs.',
    },
  );

  // Phase 4: Face Frames, Outer 4" Fillers & 1x12 Craftsman Header
  const yHeader = yDeskTop + 96; // 127.125"
  parts.push(
    {
      id: 'frame-vert-l',
      name: 'Left Seam 1×2 Face Frame (96")',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'trim',
      materialLabel: '1×2 Primed Poplar',
      position: [32.5, yDeskTop, 11.25],
      size: [1.5, 96, 0.75],
      explodeOffset: [0, 0, 8],
    },
    {
      id: 'frame-vert-r',
      name: 'Right Seam 1×2 Face Frame (96")',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'trim',
      materialLabel: '1×2 Primed Poplar',
      position: [92.5, yDeskTop, 11.25],
      size: [1.5, 96, 0.75],
      explodeOffset: [0, 0, 8],
    },
    {
      id: 'frame-vert-center',
      name: 'Upper Center 1×2 Face Frame (48")',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'trim',
      materialLabel: '1×2 Primed Poplar',
      position: [62.5, yCenterBoxes, 11.25],
      size: [1.5, 48, 0.75],
      explodeOffset: [0, 0, 8],
    },
    {
      id: 'frame-bridge-stiffener',
      name: '58.50" Horizontal Bridge Stiffener',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'trim',
      materialLabel: '1×2 Primed Poplar',
      position: [34.0, yBridge, 11.25],
      size: [58.5, 1.5, 0.75],
      explodeOffset: [0, -1, 10],
    },
    {
      id: 'upper-filler-cleat-l',
      name: 'Left Upper Side-Wall 1×2 Cleat (92")',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'framing',
      materialLabel: '1×2 Primed Poplar (92" wall cleat)',
      position: [0, yDeskTop + 2, 9.75],
      size: [0.75, 92, 1.5],
      explodeOffset: [-3, 0, 2],
    },
    {
      id: 'upper-filler-l',
      name: 'Left Upper Outer Filler (4.00"×96")',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'trim',
      materialLabel: '1×6 Primed Poplar ripped to 4.00"',
      position: [0, yDeskTop, 11.25],
      size: [4.0, 96, 0.75],
      explodeOffset: [-5, 0, 6],
    },
    {
      id: 'upper-filler-cleat-r',
      name: 'Right Upper Side-Wall 1×2 Cleat (92")',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'framing',
      materialLabel: '1×2 Primed Poplar (92" wall cleat)',
      position: [125.75, yDeskTop + 2, 9.75],
      size: [0.75, 92, 1.5],
      explodeOffset: [3, 0, 2],
    },
    {
      id: 'upper-filler-r',
      name: 'Right Upper Outer Filler (4.00"×96")',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'trim',
      materialLabel: '1×6 Primed Poplar ripped to 4.00"',
      position: [122.5, yDeskTop, 11.25],
      size: [4.0, 96, 0.75],
      explodeOffset: [5, 0, 6],
    },
    // Hidden 2x4 ceiling cleat + 4 vertical 8-3/8" spacer blocks + 1x12 Craftsman Header
    ...[8, 44, 82, 117].map((sx, idx) => ({
      id: `header-spacer-${idx}`,
      name: `Header Vertical 2×4 Spacer Block #${idx + 1} (8-3/8")`,
      assemblyId: 'trim-header',
      phase: 4,
      role: 'framing' as const,
      materialLabel: '2×4 Kiln-Dried SPF (8-3/8" vertical spacer)',
      position: [sx, yHeader, 9.75] as [number, number, number],
      size: [3.5, 8.375, 1.5] as [number, number, number],
      explodeOffset: [0, 3, -1] as [number, number, number],
    })),
    {
      id: 'header-ceiling-cleat',
      name: 'Hidden 2×4 Ceiling Cleat (126.5")',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'framing',
      materialLabel: '2×4 Kiln-Dried SPF',
      position: [0, 135.5, 9.75],
      size: [126.5, 3.5, 1.5],
      explodeOffset: [0, 4, -2],
    },
    {
      id: 'header-fascia',
      name: '1×12 Flat Craftsman Header Fascia (126.5")',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'trim',
      materialLabel: '1×12 Primed MDF / Pine',
      position: [0, yHeader, 11.25],
      size: [126.5, 11.875, 0.75],
      explodeOffset: [0, 6, 6],
    },
    {
      id: 'header-top-cap',
      name: 'Top 1×2 Header Cap (126.5")',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'trim',
      materialLabel: '1×2 Primed Poplar',
      position: [0, 137.5, 12.0],
      size: [126.5, 1.5, 0.75],
      explodeOffset: [0, 9, 11],
    },
    {
      id: 'header-bottom-trim',
      name: 'Bottom 1×2 Header Trim (126.5")',
      assemblyId: 'trim-header',
      phase: 4,
      role: 'trim',
      materialLabel: '1×2 Primed Poplar',
      position: [0, yHeader, 12.0],
      size: [126.5, 1.5, 0.75],
      explodeOffset: [0, 4, 11],
    },
  );

  fasteners.push(
    {
      id: 'fast-header-ceiling',
      assemblyId: 'trim-header',
      partId: 'header-ceiling-cleat',
      phase: 4,
      label: 'Ceiling Cleat into Joists',
      screwTypeId: 'grk-r4-3',
      count: 16,
      lengthIn: 3.0,
      maxSafeDepthIn: 4.0,
      positions: [16, 40, 64, 88, 112].map((x) => [x, 137.5, 10.5]),
      direction: [0, 1, 0],
    },
    {
      id: 'fast-header-bottom-trim',
      assemblyId: 'trim-header',
      partId: 'header-bottom-trim',
      phase: 4,
      label: 'Bottom Header 1×2 Trim Screws (Careful: 1.5" max depth!)',
      screwTypeId: 'grk-pan-1.25',
      count: 16,
      lengthIn: 1.25,
      maxSafeDepthIn: 1.5,
      positions: [18, 46, 74, 102].map((x) => [x, yHeader + 0.75, 12.75]),
      direction: [0, 0, -1],
      notes: 'MUST use 1¼" T15 here — 2" screws will poke through into Tier 6!',
    },
    {
      id: 'fast-face-frames',
      assemblyId: 'trim-header',
      partId: 'frame-vert-l',
      phase: 4,
      label: 'Vertical Face Frames & Bridge Stiffener',
      screwTypeId: 'grk-trim-2',
      count: 42,
      lengthIn: 2.0,
      maxSafeDepthIn: 2.5,
      positions: [
        [33.25, 50, 12.0],
        [33.25, 95, 12.0],
        [93.25, 50, 12.0],
        [93.25, 95, 12.0],
        [63.25, 100, 12.0],
      ],
      direction: [0, 0, -1],
    },
  );

  return { parts, fasteners };
}
