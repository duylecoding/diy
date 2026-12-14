import { DEFAULT_FINISH } from './palettes';
import type { WorkspaceProject } from './projectStore';
import type {
  Assembly,
  FastenerJoint,
  FinishSelection,
  FurnitureItem,
  MaterialRole,
  PartBlock,
  PartShape,
  PhaseInfo,
  ProjectPlan,
  RoomConfig,
  ShoppingItem,
  ToolItem,
} from './types';

export type ModuleKind =
  | 'base_plinth'
  | 'shaker_cabinet'
  | 'bookcase'
  | 'desk_slab'
  | 'floating_shelf'
  | 'craftsman_header'
  | 'wall_filler';

export interface BlueprintModule {
  kind: ModuleKind;
  name: string;
  phase?: number;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  shelfCount?: number;
  cableFlapDepth?: number;
  role?: MaterialRole;
}

export interface BlueprintRawBlock {
  name: string;
  assembly?: string;
  phase?: number;
  role?: MaterialRole;
  material?: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  shape?: PartShape;
  colorHex?: string;
  notes?: string;
}

export interface BlockPlanBlueprint {
  schemaVersion?: string;
  title: string;
  subtitle?: string;
  finish?: Partial<FinishSelection>;
  room?: Partial<RoomConfig>;
  phases?: PhaseInfo[];
  modules?: BlueprintModule[];
  blocks?: BlueprintRawBlock[];
  furniture?: FurnitureItem[];
  shoppingList?: ShoppingItem[];
  toolsRequired?: ToolItem[];
}

export interface BlueprintParseResult {
  project?: WorkspaceProject;
  errors: string[];
}

export function extractBlockPlanJson(text: string): string | null {
  const fenced = text.match(/```(?:blockplan|json)\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const trimmed = text.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) return trimmed;
  return null;
}

function compileModule(
  mod: BlueprintModule,
  index: number,
): { assembly: Assembly; parts: PartBlock[]; fasteners: FastenerJoint[] } {
  const asmId = `mod-${mod.kind}-${index}`;
  const phase = mod.phase ?? 2;
  const parts: PartBlock[] = [];
  const fasteners: FastenerJoint[] = [];
  const { x, y, z, w, h, d } = mod;

  const assembly: Assembly = {
    id: asmId,
    name: mod.name,
    phase,
    category:
      mod.kind === 'base_plinth'
        ? 'base'
        : mod.kind === 'shaker_cabinet'
          ? 'cabinet'
          : mod.kind === 'desk_slab'
            ? 'desk'
            : mod.kind === 'bookcase' || mod.kind === 'floating_shelf'
              ? 'bookcase'
              : 'trim',
    description: `${mod.kind.replace('_', ' ')} (${w}" W × ${h}" H × ${d}" D)`,
    popOutOffset: [0, 0, 14],
  };

  switch (mod.kind) {
    case 'base_plinth': {
      parts.push(
        {
          id: `${asmId}-back`,
          name: `${mod.name} Back Rail`,
          assemblyId: asmId,
          phase,
          role: 'framing',
          materialLabel: '2×6 SPF',
          position: [x, y, z],
          size: [w, h, 1.5],
          explodeOffset: [0, 0, -4],
        },
        {
          id: `${asmId}-front`,
          name: `${mod.name} Front Rail`,
          assemblyId: asmId,
          phase,
          role: 'framing',
          materialLabel: '2×6 SPF',
          position: [x, y, z + Math.max(2, d - 2.25)],
          size: [w, h, 1.5],
          explodeOffset: [0, 0, 4],
        },
        {
          id: `${asmId}-plinth`,
          name: `${mod.name} Front Baseboard Plinth`,
          assemblyId: asmId,
          phase,
          role: 'trim',
          materialLabel: 'Primed Baseboard',
          position: [x, y, z + Math.max(0.75, d - 0.75)],
          size: [w, h, 0.75],
          explodeOffset: [0, 0, 10],
        },
      );
      break;
    }

    case 'shaker_cabinet': {
      const doorW = (w - 0.5) / 2;
      parts.push(
        {
          id: `${asmId}-box`,
          name: `${mod.name} Carcass`,
          assemblyId: asmId,
          phase,
          role: 'paint',
          materialLabel: '3/4" Cabinet Plywood',
          position: [x, y, z],
          size: [w, h, Math.max(2, d - 0.75)],
          explodeOffset: [0, 0, 0],
        },
        {
          id: `${asmId}-door-l`,
          name: `${mod.name} Left Door`,
          assemblyId: asmId,
          phase,
          role: 'paint',
          materialLabel: 'Shaker Door',
          position: [x + 0.125, y + 0.25, z + d - 0.75],
          size: [doorW, h - 0.5, 0.75],
          explodeOffset: [-3, 0, 10],
        },
        {
          id: `${asmId}-door-r`,
          name: `${mod.name} Right Door`,
          assemblyId: asmId,
          phase,
          role: 'paint',
          materialLabel: 'Shaker Door',
          position: [x + doorW + 0.375, y + 0.25, z + d - 0.75],
          size: [doorW, h - 0.5, 0.75],
          explodeOffset: [3, 0, 10],
        },
        {
          id: `${asmId}-pull-l`,
          name: `${mod.name} Left Pull`,
          assemblyId: asmId,
          phase,
          role: 'hardware',
          materialLabel: 'Cabinet Pull',
          position: [x + doorW - 1.5, y + h * 0.6, z + d],
          size: [0.5, 5, 1],
          explodeOffset: [-3, 0, 13],
        },
        {
          id: `${asmId}-pull-r`,
          name: `${mod.name} Right Pull`,
          assemblyId: asmId,
          phase,
          role: 'hardware',
          materialLabel: 'Cabinet Pull',
          position: [x + doorW + 1.5, y + h * 0.6, z + d],
          size: [0.5, 5, 1],
          explodeOffset: [3, 0, 13],
        },
      );
      break;
    }

    case 'bookcase': {
      const shelves = Math.max(1, mod.shelfCount ?? Math.max(2, Math.floor(h / 16)));
      parts.push(
        {
          id: `${asmId}-side-l`,
          name: `${mod.name} Left Upright`,
          assemblyId: asmId,
          phase,
          role: mod.role ?? 'paint',
          materialLabel: '3/4" Birch Plywood',
          position: [x, y, z + 0.25],
          size: [0.75, h, Math.max(2, d - 0.25)],
          explodeOffset: [-4, 0, 0],
        },
        {
          id: `${asmId}-side-r`,
          name: `${mod.name} Right Upright`,
          assemblyId: asmId,
          phase,
          role: mod.role ?? 'paint',
          materialLabel: '3/4" Birch Plywood',
          position: [x + w - 0.75, y, z + 0.25],
          size: [0.75, h, Math.max(2, d - 0.25)],
          explodeOffset: [4, 0, 0],
        },
        {
          id: `${asmId}-back`,
          name: `${mod.name} 1/4" Back Panel`,
          assemblyId: asmId,
          phase,
          role: 'back_panel',
          materialLabel: '1/4" Plywood Back',
          position: [x, y, z],
          size: [w, h, 0.25],
          explodeOffset: [0, 0, -5],
        },
      );
      for (let i = 1; i <= shelves; i++) {
        const sy = y + (i * h) / shelves - 0.75;
        parts.push({
          id: `${asmId}-shelf-${i}`,
          name: i === shelves ? `${mod.name} Top Cap` : `${mod.name} Shelf #${i}`,
          assemblyId: asmId,
          phase,
          role: mod.role ?? 'paint',
          materialLabel: '3/4" Birch Plywood',
          position: [x + 0.75, sy, z + 0.25],
          size: [Math.max(1, w - 1.5), 0.75, Math.max(2, d - 0.25)],
          explodeOffset: [0, (i - shelves / 2) * 1.2, 5],
        });
      }
      break;
    }

    case 'desk_slab': {
      const flapD = mod.cableFlapDepth ?? 0;
      const mainD = Math.max(6, d - flapD);
      parts.push({
        id: `${asmId}-main`,
        name: `${mod.name} Main Slab`,
        assemblyId: asmId,
        phase,
        role: mod.role ?? 'wood',
        materialLabel: '1.5" Butcher Block',
        position: [x, y, z + flapD],
        size: [w, h, mainD],
        explodeOffset: [0, 4, 7],
      });
      if (flapD > 0) {
        parts.push({
          id: `${asmId}-flap`,
          name: `${mod.name} Hinged Cable Flap`,
          assemblyId: asmId,
          phase,
          role: mod.role ?? 'wood',
          materialLabel: '1.5" Butcher Block',
          position: [x, y, z],
          size: [w, h, flapD],
          explodeOffset: [0, 8, -2],
        });
      }
      break;
    }

    case 'floating_shelf': {
      parts.push(
        {
          id: `${asmId}-cleat`,
          name: `${mod.name} Hidden Wall Cleat`,
          assemblyId: asmId,
          phase,
          role: 'framing',
          materialLabel: '2×2 Wall Cleat',
          position: [x + 1, y + 0.5, z],
          size: [Math.max(2, w - 2), Math.max(1, h - 1), 1.5],
          explodeOffset: [0, 0, -4],
        },
        {
          id: `${asmId}-box`,
          name: mod.name,
          assemblyId: asmId,
          phase,
          role: mod.role ?? 'wood',
          materialLabel: 'Floating Shelf Box',
          position: [x, y, z],
          size: [w, h, d],
          explodeOffset: [0, 0, 8],
        },
      );
      break;
    }

    case 'craftsman_header': {
      parts.push(
        {
          id: `${asmId}-fascia`,
          name: `${mod.name} Fascia`,
          assemblyId: asmId,
          phase,
          role: 'trim',
          materialLabel: '1×12 Primed Fascia',
          position: [x, y, z],
          size: [w, h, 0.75],
          explodeOffset: [0, 4, 6],
        },
        {
          id: `${asmId}-top`,
          name: `${mod.name} Top Cap`,
          assemblyId: asmId,
          phase,
          role: 'trim',
          materialLabel: '1×2 Primed Poplar',
          position: [x, y + h - 1.5, z + 0.75],
          size: [w, 1.5, 0.75],
          explodeOffset: [0, 7, 10],
        },
        {
          id: `${asmId}-bot`,
          name: `${mod.name} Bottom Trim`,
          assemblyId: asmId,
          phase,
          role: 'trim',
          materialLabel: '1×2 Primed Poplar',
          position: [x, y, z + 0.75],
          size: [w, 1.5, 0.75],
          explodeOffset: [0, 2, 10],
        },
      );
      break;
    }

    case 'wall_filler': {
      parts.push({
        id: `${asmId}-filler`,
        name: mod.name,
        assemblyId: asmId,
        phase,
        role: mod.role ?? 'trim',
        materialLabel: 'Primed Trim Filler',
        position: [x, y, z],
        size: [w, h, d],
        explodeOffset: [0, 0, 7],
      });
      break;
    }
  }

  return { assembly, parts, fasteners };
}

export function compileBlockPlanJson(rawJson: string): BlueprintParseResult {
  let data: BlockPlanBlueprint;
  try {
    data = JSON.parse(rawJson) as BlockPlanBlueprint;
  } catch (err) {
    return {
      errors: [
        `Invalid JSON syntax: ${err instanceof Error ? err.message : 'parse failed'}`,
      ],
    };
  }

  const errors: string[] = [];
  if (!data || typeof data !== 'object') {
    return { errors: ['Blueprint must be a JSON object.'] };
  }
  if (!data.title || typeof data.title !== 'string') {
    errors.push('Missing required string field: "title".');
  }
  const hasModules = Array.isArray(data.modules) && data.modules.length > 0;
  const hasBlocks = Array.isArray(data.blocks) && data.blocks.length > 0;
  if (!hasModules && !hasBlocks) {
    errors.push('Provide at least one entry in "modules" or "blocks".');
  }

  const assemblies: Assembly[] = [];
  const parts: PartBlock[] = [];
  const fasteners: FastenerJoint[] = [];

  if (Array.isArray(data.modules)) {
    data.modules.forEach((mod, idx) => {
      if (
        typeof mod.w !== 'number' ||
        typeof mod.h !== 'number' ||
        typeof mod.d !== 'number' ||
        mod.w <= 0 ||
        mod.h <= 0 ||
        mod.d <= 0
      ) {
        errors.push(`Module #${idx + 1} ("${mod.name ?? mod.kind}") has invalid w/h/d dimensions.`);
        return;
      }
      const compiled = compileModule(mod, idx);
      assemblies.push(compiled.assembly);
      parts.push(...compiled.parts);
      fasteners.push(...compiled.fasteners);
    });
  }

  if (Array.isArray(data.blocks)) {
    const rawAsmMap = new Map<string, string>();
    data.blocks.forEach((blk, idx) => {
      if (
        typeof blk.w !== 'number' ||
        typeof blk.h !== 'number' ||
        typeof blk.d !== 'number' ||
        blk.w <= 0 ||
        blk.h <= 0 ||
        blk.d <= 0
      ) {
        errors.push(`Block #${idx + 1} ("${blk.name ?? 'unnamed'}") has invalid w/h/d dimensions.`);
        return;
      }
      const asmName = blk.assembly?.trim() || 'Custom Blocks';
      let asmId = rawAsmMap.get(asmName);
      if (!asmId) {
        asmId = `raw-asm-${rawAsmMap.size}`;
        rawAsmMap.set(asmName, asmId);
        assemblies.push({
          id: asmId,
          name: asmName,
          phase: blk.phase ?? 1,
          category: 'framing',
          description: `Custom block assembly: ${asmName}`,
          popOutOffset: [0, 0, 12],
        });
      }
      parts.push({
        id: `raw-blk-${idx}`,
        name: blk.name || `Block #${idx + 1}`,
        assemblyId: asmId,
        phase: blk.phase ?? 1,
        role: blk.role ?? 'paint',
        materialLabel: blk.material ?? '3/4" Plywood',
        position: [blk.x ?? 0, blk.y ?? 0, blk.z ?? 0],
        size: [blk.w, blk.h, blk.d],
        explodeOffset: [0, 0, 6],
        shape: blk.shape,
        colorHex: blk.colorHex,
        notes: blk.notes,
      });
    });
  }

  if (errors.length > 0) {
    return { errors };
  }

  // Compute overall bounding box from compiled parts
  let maxX = 0;
  let maxY = 0;
  let maxZ = 0;
  for (const p of parts) {
    maxX = Math.max(maxX, p.position[0] + p.size[0]);
    maxY = Math.max(maxY, p.position[1] + p.size[1]);
    maxZ = Math.max(maxZ, p.position[2] + p.size[2]);
  }

  const widthIn = Number(Math.max(24, maxX).toFixed(2));
  const heightIn = Number(Math.max(24, maxY).toFixed(2));
  const maxDepthIn = Number(Math.max(10, maxZ).toFixed(2));

  const maxPhase = Math.max(
    1,
    ...parts.map((p) => p.phase),
    ...(data.phases?.map((p) => p.number) ?? [1]),
  );
  const phases: PhaseInfo[] =
    data.phases && data.phases.length > 0
      ? data.phases
      : Array.from({ length: maxPhase }, (_, i) => ({
          number: i + 1,
          title: `Phase ${i + 1}`,
          summary: `Build phase ${i + 1} components.`,
        }));

  const defaultWall = { style: 'drywall' as const, colorHex: '#e8e2d6' };
  const room: RoomConfig = {
    environment: data.room?.environment ?? 'indoor',
    widthIn: data.room?.widthIn ?? Math.max(widthIn, 156),
    depthIn: data.room?.depthIn ?? 180,
    heightIn: data.room?.heightIn ?? Math.max(heightIn, 108),
    showRoom: data.room?.showRoom ?? true,
    rightDoorWidthIn: data.room?.rightDoorWidthIn ?? 30,
    rightDoorDistanceFromBackIn: data.room?.rightDoorDistanceFromBackIn ?? maxDepthIn + 2,
    rightDoorDouble: data.room?.rightDoorDouble ?? false,
    showDoorSwing: data.room?.showDoorSwing ?? true,
    floorStyle: data.room?.floorStyle ?? 'carpet',
    floorColorHex: data.room?.floorColorHex ?? '#cbbca8',
    frontWindow: {
      enabled: data.room?.frontWindow?.enabled ?? true,
      widthIn: data.room?.frontWindow?.widthIn ?? 60,
      heightIn: data.room?.frontWindow?.heightIn ?? 64,
      sillHeightIn: data.room?.frontWindow?.sillHeightIn ?? 28,
      shadeClosed: data.room?.frontWindow?.shadeClosed ?? 0.35,
    },
    walls: {
      back: data.room?.walls?.back ?? { ...defaultWall },
      left: data.room?.walls?.left ?? { ...defaultWall },
      right: data.room?.walls?.right ?? { ...defaultWall },
      front: data.room?.walls?.front ?? { ...defaultWall },
    },
  };

  const uid = `bp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const plan: ProjectPlan = {
    id: uid,
    title: data.title,
    subtitle:
      data.subtitle ?? `${widthIn}" W × ${heightIn}" H × ${maxDepthIn}" D`,
    widthIn,
    heightIn,
    maxDepthIn,
    phases,
    assemblies,
    parts,
    fasteners,
    shoppingList: data.shoppingList ?? [],
    toolsRequired: data.toolsRequired ?? [],
    room,
  };

  return {
    errors: [],
    project: {
      id: uid,
      plan,
      finish: { ...DEFAULT_FINISH, ...data.finish },
      furniture: Array.isArray(data.furniture) ? data.furniture : [],
      activePhase: phases.length,
    },
  };
}
