import {
  compileBlockPlanJson,
  extractBlockPlanJson,
} from './blueprintSchema';
import { DEFAULT_FINISH } from './palettes';
import { STATE_BLOCK_END, STATE_BLOCK_START } from './planExporter';
import { createLibraryDeskPlan } from './presets/libraryDesk';
import type { WorkspaceProject } from './projectStore';
import type {
  Assembly,
  FastenerJoint,
  FinishSelection,
  FurnitureItem,
  PartBlock,
  PhaseInfo,
  ProjectPlan,
} from './types';

function extractNumber(pattern: RegExp, text: string, fallback: number): number {
  const m = text.match(pattern);
  if (!m) return fallback;
  const val = parseFloat(m[1]);
  return Number.isFinite(val) ? val : fallback;
}

function parseRoomDims(text: string): { widthIn?: number; depthIn?: number } {
  // Matches e.g. "13 x 15 ft", "13' x 15'", "13ft x 15ft"
  const m = text.match(
    /(\d+(?:\.\d+)?)\s*(?:'|ft)?\s*[x×]\s*(\d+(?:\.\d+)?)\s*(?:'|ft)/i,
  );
  if (!m) return {};
  return {
    widthIn: Math.round(parseFloat(m[1]) * 12),
    depthIn: Math.round(parseFloat(m[2]) * 12),
  };
}

function parsePhases(text: string): PhaseInfo[] {
  const phases: PhaseInfo[] = [];
  const regex = /^#{2,4}\s*PHASE\s*(\d+)\s*[:\-–]\s*(.+)$/gim;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    phases.push({
      number: parseInt(match[1], 10),
      title: match[2].replace(/[`*]/g, '').trim(),
      summary: `Imported from Phase ${match[1]} of your plan.`,
    });
  }
  return phases;
}

function parseScrewLines(text: string): FastenerJoint[] {
  const joints: FastenerJoint[] = [];
  const lines = text.split(/\r?\n/);
  let idx = 0;

  for (const line of lines) {
    if (!/(screw|grk|torx|t10|t15|t25|nail)/i.test(line)) continue;
    const lenMatch = line.match(/(\d+(?:\.\d+)?|\d+\s*[½¼¾])\s*"/);
    let lengthIn = 2.0;
    if (lenMatch) {
      const raw = lenMatch[1]
        .replace('½', '.5')
        .replace('¼', '.25')
        .replace('¾', '.75')
        .replace(/\s+/g, '');
      const parsed = parseFloat(raw);
      if (Number.isFinite(parsed)) lengthIn = parsed;
    }

    const screwTypeId =
      lengthIn >= 2.75
        ? 'grk-r4-3'
        : lengthIn >= 2.25
          ? 'grk-cab-2.5'
          : lengthIn >= 1.75
            ? 'grk-trim-2'
            : 'grk-pan-1.25';

    const countMatch = line.match(/\((\d+)\s*ct\)|(\d+)\s*[×x]/i);
    const count = countMatch
      ? parseInt(countMatch[1] || countMatch[2], 10)
      : 12;

    joints.push({
      id: `parsed-fast-${idx}`,
      assemblyId: 'parsed-frame',
      partId: 'parsed-base-0',
      phase: 1,
      label: line.replace(/^[-*\s\[\]x`]+/i, '').slice(0, 56),
      screwTypeId,
      count: Math.min(200, Math.max(2, count)),
      lengthIn,
      maxSafeDepthIn: Number((lengthIn + 0.5).toFixed(2)),
      positions: [[18 + idx * 14, 18, 12]],
      direction: [0, 0, -1],
    });
    idx++;
    if (idx >= 8) break;
  }

  return joints;
}

/**
 * Extracts printable text from a raw PDF ArrayBuffer as a lightweight zero-dependency fallback
 * alongside markdown/plain-text files.
 */
export function extractTextFromPdfBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let text = '';
  for (let i = 0; i < bytes.length; i++) {
    const ch = bytes[i];
    if ((ch >= 32 && ch <= 126) || ch === 10 || ch === 13) {
      text += String.fromCharCode(ch);
    } else {
      text += ' ';
    }
  }
  return text.replace(/\s{3,}/g, '\n');
}

export function parseMarkdownToPlan(
  markdown: string,
  fileName = 'Uploaded Plan',
): ProjectPlan {
  const trimmed = markdown.trim();

  // If this looks like the Built-In Library Desk manual, load the full-fidelity
  // model and apply any custom dimensions/room specs from the uploaded text.
  if (
    /built-in library desk/i.test(trimmed) ||
    (/hampton bay/i.test(trimmed) && /walnut/i.test(trimmed))
  ) {
    const base = createLibraryDeskPlan();
    const roomDims = parseRoomDims(trimmed);
    return {
      ...base,
      id: `imported-${Date.now()}`,
      subtitle: `Imported from ${fileName} · ${base.subtitle}`,
      room: {
        ...base.room,
        widthIn: roomDims.widthIn ?? base.room.widthIn,
        depthIn: roomDims.depthIn ?? base.room.depthIn,
      },
      sourceMarkdown: trimmed,
    };
  }

  // Generic DIY Markdown / LLM Plan -> Parametric Blocky 3D Model
  const titleMatch = trimmed.match(/^#\s+(.+)$/m);
  const title = titleMatch
    ? titleMatch[1].replace(/[`*]/g, '').trim()
    : fileName.replace(/\.(md|txt|pdf)$/i, '');

  const widthIn = extractNumber(
    /(\d+(?:\.\d+)?)\s*"?\s*W(?:ide|idth)?\b/i,
    trimmed,
    96,
  );
  const heightIn = extractNumber(
    /(\d+(?:\.\d+)?)\s*"?\s*H(?:igh|eight)?\b/i,
    trimmed,
    96,
  );
  const depthIn = extractNumber(
    /(\d+(?:\.\d+)?)\s*"?\s*D(?:eep|epth)?\b/i,
    trimmed,
    18,
  );

  const hasDesk = /desk|butcher block|countertop|workbench/i.test(trimmed);
  const hasCabinets = /cabinet|base|drawer|cupboard/i.test(trimmed);
  const hasShelves = /shelf|shelves|bookcase|bookshelf|cubby/i.test(trimmed);
  const hasHeader = /header|crown|trim|fascia|valance/i.test(trimmed);

  const parsedPhases = parsePhases(trimmed);
  const phases: PhaseInfo[] =
    parsedPhases.length > 0
      ? parsedPhases
      : [
          {
            number: 1,
            title: 'Base & Framing',
            summary: 'Toe-kick base and structural framing.',
          },
          {
            number: 2,
            title: 'Lower Cabinets & Work Surface',
            summary: 'Lower storage modules and countertop.',
          },
          {
            number: 3,
            title: 'Upper Shelving / Carcass',
            summary: 'Vertical uprights and shelving bays.',
          },
          {
            number: 4,
            title: 'Face Frame & Trim',
            summary: 'Front trim and top header.',
          },
        ];

  const assemblies: Assembly[] = [];
  const parts: PartBlock[] = [];
  const fasteners: FastenerJoint[] = parseScrewLines(trimmed);

  // Phase 1: Base frame
  assemblies.push({
    id: 'parsed-frame',
    name: 'Base Plinth & Framing',
    phase: 1,
    category: 'base',
    description: `${widthIn}" × 4.5" structural base frame.`,
    popOutOffset: [0, 0, 12],
  });
  parts.push({
    id: 'parsed-base-0',
    name: `Base Plinth (${widthIn}" × 4.5" × ${depthIn - 1}")`,
    assemblyId: 'parsed-frame',
    phase: 1,
    role: 'framing',
    materialLabel: '2×4 / 2×6 Framing Lumber',
    position: [0, 0, 0],
    size: [widthIn, 4.5, Math.max(10, depthIn - 1)],
    explodeOffset: [0, -3, 4],
  });

  // Phase 2: Lower cabinets or workbench
  const lowerH = hasCabinets || hasDesk ? Math.min(30, heightIn * 0.35) : 0;
  if (lowerH > 0) {
    assemblies.push({
      id: 'parsed-lower',
      name: hasDesk ? 'Lower Cabinets & Desktop' : 'Lower Storage Bays',
      phase: 2,
      category: hasDesk ? 'desk' : 'cabinet',
      description: `Lower section (${widthIn}" W × ${lowerH.toFixed(1)}" H).`,
      popOutOffset: [0, 0, 16],
    });

    const bays = widthIn >= 84 ? 3 : 2;
    const bayW = widthIn / bays;
    for (let i = 0; i < bays; i++) {
      if (hasDesk && bays === 3 && i === 1) continue; // open kneehole
      parts.push({
        id: `parsed-cab-${i}`,
        name: `Lower Cabinet Bay #${i + 1} (${bayW.toFixed(1)}" W)`,
        assemblyId: 'parsed-lower',
        phase: 2,
        role: 'paint',
        materialLabel: '3/4" Cabinet Plywood',
        position: [i * bayW, 4.5, 0],
        size: [bayW - 0.5, lowerH - 6, depthIn - 1.5],
        explodeOffset: [(i - 1) * 4, 0, 8],
      });
    }

    parts.push({
      id: 'parsed-counter',
      name: hasDesk ? `Desktop Slab (${widthIn}" × 1.5")` : `Countertop (${widthIn}")`,
      assemblyId: 'parsed-lower',
      phase: 2,
      role: 'wood',
      materialLabel: '1.5" Butcher Block / Countertop',
      position: [0, lowerH - 1.5, 0],
      size: [widthIn, 1.5, depthIn],
      explodeOffset: [0, 5, 6],
    });
  }

  // Phase 3: Upper shelving
  const upperStart = Math.max(4.5, lowerH);
  const upperH = heightIn - upperStart - (hasHeader ? 6 : 0);
  if (hasShelves || upperH > 24) {
    assemblies.push({
      id: 'parsed-shelves',
      name: 'Upper Shelving Bays',
      phase: 3,
      category: 'bookcase',
      description: `Modular ${widthIn}" × ${upperH.toFixed(1)}" shelving unit.`,
      popOutOffset: [0, 2, 14],
    });

    const shelfDepth = Math.min(12, depthIn);
    const cols = Math.max(2, Math.round(widthIn / 30));
    const colW = widthIn / cols;

    for (let c = 0; c <= cols; c++) {
      parts.push({
        id: `parsed-upright-${c}`,
        name: `Vertical Upright #${c + 1}`,
        assemblyId: 'parsed-shelves',
        phase: 3,
        role: 'paint',
        materialLabel: '3/4" Sanded Plywood',
        position: [Math.min(widthIn - 0.75, c * colW), upperStart, 0.25],
        size: [0.75, upperH, shelfDepth],
        explodeOffset: [(c - cols / 2) * 3, 0, 0],
      });
    }

    const tiers = Math.max(2, Math.floor(upperH / 16));
    for (let t = 1; t <= tiers; t++) {
      const y = upperStart + (t * upperH) / tiers - 0.75;
      parts.push({
        id: `parsed-shelf-tier-${t}`,
        name: `Shelf Tier #${t} (${widthIn}")`,
        assemblyId: 'parsed-shelves',
        phase: 3,
        role: 'paint',
        materialLabel: '3/4" Sanded Plywood',
        position: [0.75, y, 0.25],
        size: [widthIn - 1.5, 0.75, shelfDepth],
        explodeOffset: [0, t * 1.5, 6],
      });
    }

    parts.push({
      id: 'parsed-back',
      name: `1/4" Back Panel (${widthIn}" × ${upperH.toFixed(1)}")`,
      assemblyId: 'parsed-shelves',
      phase: 3,
      role: 'back_panel',
      materialLabel: '1/4" Plywood Back',
      position: [0, upperStart, 0],
      size: [widthIn, upperH, 0.25],
      explodeOffset: [0, 0, -6],
    });
  }

  // Phase 4: Top header / crown
  if (hasHeader || heightIn >= 84) {
    assemblies.push({
      id: 'parsed-header',
      name: 'Top Trim & Header',
      phase: Math.min(4, phases.length),
      category: 'trim',
      description: `${widthIn}" top header fascia.`,
      popOutOffset: [0, 5, 12],
    });
    parts.push({
      id: 'parsed-header-board',
      name: `Top Header Fascia (${widthIn}" × 6")`,
      assemblyId: 'parsed-header',
      phase: Math.min(4, phases.length),
      role: 'trim',
      materialLabel: '1×6 Primed Trim',
      position: [0, heightIn - 6, Math.min(12, depthIn)],
      size: [widthIn, 6, 0.75],
      explodeOffset: [0, 6, 8],
    });
  }

  if (fasteners.length === 0) {
    fasteners.push({
      id: 'parsed-default-screws',
      assemblyId: 'parsed-frame',
      partId: 'parsed-base-0',
      phase: 1,
      label: 'Primary Structural Screws',
      screwTypeId: 'grk-cab-2.5',
      count: 24,
      lengthIn: 2.5,
      maxSafeDepthIn: 3.0,
      positions: [
        [12, 2.25, depthIn - 1],
        [widthIn / 2, 2.25, depthIn - 1],
        [widthIn - 12, 2.25, depthIn - 1],
      ],
      direction: [0, 0, -1],
    });
  }

  const roomDims = parseRoomDims(trimmed);

  return {
    id: `imported-${Date.now()}`,
    title,
    subtitle: `Imported from ${fileName} · ${widthIn}" W × ${heightIn}" H × ${depthIn}" D`,
    widthIn,
    heightIn,
    maxDepthIn: depthIn,
    phases,
    assemblies,
    parts,
    fasteners,
    shoppingList: [
      {
        id: 'gen-lumber',
        phase: 1,
        aisle: 'Framing Lumber',
        name: '2×4 Kiln-Dried SPF Framing Lumber',
        qty: '4 boards',
        estCost: '$24',
      },
      {
        id: 'gen-ply',
        phase: 2,
        aisle: 'Sheet Goods',
        name: '3/4" Sanded Cabinet Plywood (4×8)',
        qty: '3 sheets',
        estCost: '$210',
      },
      {
        id: 'gen-screws',
        phase: 1,
        aisle: 'Hardware',
        name: 'GRK Star-Drive Structural & Trim Screws',
        qty: '2 boxes',
        estCost: '$36',
      },
      {
        id: 'gen-trim',
        phase: Math.min(4, phases.length),
        aisle: 'Moulding & Trim',
        name: 'Primed 1×2 & 1×6 Trim Boards',
        qty: '6 boards',
        estCost: '$65',
      },
    ],
    toolsRequired: [
      { id: 'gen-drill', phases: [1, 2, 3, 4], name: 'Cordless Drill + Impact Driver', owned: true },
      { id: 'gen-saw', phases: [1, 2, 3, 4], name: 'Circular Saw + Straight Edge Guide', owned: true },
      { id: 'gen-level', phases: [1, 2, 3], name: 'Level + Stud Finder + Tape Measure', owned: true },
    ],
    room: {
      widthIn: roomDims.widthIn ?? Math.max(widthIn + 24, 156),
      depthIn: roomDims.depthIn ?? 180,
      heightIn: Math.max(heightIn, 108),
      showRoom: true,
      rightDoorWidthIn: 30,
      rightDoorDistanceFromBackIn: depthIn + 2,
      rightDoorDouble: false,
      showDoorSwing: true,
      floorStyle: 'carpet',
      floorColorHex: '#cbbca8',
      frontWindow: {
        enabled: true,
        widthIn: 56,
        heightIn: 64,
        sillHeightIn: 28,
        shadeClosed: 0.35,
      },
      walls: {
        back: { style: 'drywall', colorHex: '#e8e2d6' },
        left: { style: 'drywall', colorHex: '#e8e2d6' },
        right: { style: 'drywall', colorHex: '#e8e2d6' },
        front: { style: 'drywall', colorHex: '#e8e2d6' },
      },
    },
    sourceMarkdown: trimmed,
  };
}

/**
 * Parses either a BlockPlan-exported Markdown file (restoring 100% exact room,
 * wall finishes, custom colors, furniture coordinates, and checklists) or any
 * raw LLM-generated DIY Markdown/PDF plan into a WorkspaceProject.
 */
export function parseMarkdownToWorkspace(
  markdown: string,
  fileName = 'Uploaded Plan',
): WorkspaceProject {
  const startIdx = markdown.indexOf(STATE_BLOCK_START);
  if (startIdx !== -1) {
    const jsonStart = startIdx + STATE_BLOCK_START.length;
    const endIdx = markdown.indexOf(STATE_BLOCK_END, jsonStart);
    if (endIdx !== -1) {
      try {
        const rawJson = markdown.slice(jsonStart, endIdx).trim();
        const parsed = JSON.parse(rawJson) as {
          plan?: ProjectPlan;
          finish?: FinishSelection;
          furniture?: FurnitureItem[];
          activePhase?: number;
        };
        if (parsed.plan && parsed.finish) {
          const uid = `imported-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          return {
            id: uid,
            plan: { ...parsed.plan, id: uid },
            finish: parsed.finish,
            furniture: Array.isArray(parsed.furniture) ? parsed.furniture : [],
            activePhase:
              typeof parsed.activePhase === 'number'
                ? parsed.activePhase
                : parsed.plan.phases.length,
          };
        }
      } catch {
        // Fall through to generic markdown parser
      }
    }
  }

  // 2. Check for an AI-generated ```blockplan or ```json hybrid blueprint block
  const extractedJson = extractBlockPlanJson(markdown);
  if (extractedJson) {
    const compiled = compileBlockPlanJson(extractedJson);
    if (compiled.project) {
      return compiled.project;
    }
  }

  const plan = parseMarkdownToPlan(markdown, fileName);
  const uid = `imported-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    id: uid,
    plan: { ...plan, id: uid },
    finish: { ...DEFAULT_FINISH },
    furniture: [],
    activePhase: plan.phases.length,
  };
}
