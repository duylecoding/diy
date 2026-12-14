import { createFurnitureItem } from './furnitureCatalog';
import { DEFAULT_FINISH } from './palettes';
import { parseMarkdownToPlan } from './planParser';
import {
  createBackyardFurniture,
  createBackyardPoolPlan,
} from './presets/backyardPool';
import { createLibraryDeskPlan } from './presets/libraryDesk';
import type {
  FinishSelection,
  FurnitureItem,
  ProjectPlan,
} from './types';

export interface WorkspaceProject {
  id: string;
  plan: ProjectPlan;
  finish: FinishSelection;
  furniture: FurnitureItem[];
  activePhase: number;
}

export type StarterTemplateId =
  | 'library-desk'
  | 'backyard-pool'
  | 'garage-workbench'
  | 'mudroom-bench'
  | 'blank-room';

export interface StarterTemplateOption {
  id: StarterTemplateId;
  name: string;
  description: string;
  specs: string;
}

export const STARTER_TEMPLATES: StarterTemplateOption[] = [
  {
    id: 'library-desk',
    name: 'Built-In Library Desk',
    description: 'Floor-to-ceiling bookcases with 60" seamless walnut desk.',
    specs: '126.5" W × 139" H × 17.75" D',
  },
  {
    id: 'backyard-pool',
    name: 'Backyard Pool & Restoration',
    description:
      '16\'×60\' saltwater pool, house, waterfall, pergola, 10 Taylor Junipers & native beds.',
    specs: '80\' W × 64\' D Outdoor Lot',
  },
  {
    id: 'garage-workbench',
    name: 'Garage Workbench & Storage',
    description: 'Heavy-duty 2×4 workbench with lower storage and upper shelves.',
    specs: '96" W × 84" H × 24" D',
  },
  {
    id: 'mudroom-bench',
    name: 'Mudroom Locker Bench',
    description: 'Entryway bench seat with tall locker bays and upper cubbies.',
    specs: '72" W × 90" H × 18" D',
  },
  {
    id: 'blank-room',
    name: 'Custom / Blank Room',
    description: 'Start with a clean 13\' × 15\' room, drywall, and basic base.',
    specs: '72" W × 72" H × 16" D',
  },
];

const GARAGE_MD = `# Garage Workbench & Storage
96" W x 84" H x 24" D
Room: 14 x 16 ft
### PHASE 1: Heavy 2x4 Base Frame
- 3" GRK T25 framing screws (36x)
### PHASE 2: Lower Cabinets & Butcher Block Workbench
- Lower cabinets + 96" butcher block workbench top
### PHASE 3: Upper Tool Shelves
- 3/4" plywood upper shelves
### PHASE 4: Top Trim & Header
- 1x6 header trim`;

const MUDROOM_MD = `# Mudroom Locker Bench
72" W x 90" H x 18" D
Room: 10 x 12 ft
### PHASE 1: Bench Base Plinth
- 2x4 base frame with 3" GRK T25 screws (24x)
### PHASE 2: Bench Seat & Cubby Base
- Lower cabinet bench + wood bench slab
### PHASE 3: Locker Dividers & Upper Shelves
- Plywood shelves & vertical dividers
### PHASE 4: Craftsman Crown Header
- 1x6 top header fascia`;

const STORAGE_KEY = 'blockplan_diy_workspace_v4';
const LEGACY_STORAGE_KEY = 'blockplan_diy_workspace_v3';

function createOfficeFurniture(
  roomW: number,
  roomD: number,
): FurnitureItem[] {
  const chair = createFurnitureItem('chair', roomW, roomD);
  chair.xIn = Number((roomW / 2).toFixed(1));
  chair.zIn = 38;
  chair.rotationDeg = 180;

  const lounger = createFurnitureItem('chaise-lounger', roomW, roomD);
  lounger.xIn = Number((roomW * 0.46).toFixed(1));
  lounger.zIn = roomD - 22;
  lounger.rotationDeg = 180;

  const bench = createFurnitureItem('ottoman-bench', roomW, roomD);
  bench.xIn = 11;
  bench.zIn = 112;
  bench.rotationDeg = 90;

  const lamp = createFurnitureItem('floor-lamp', roomW, roomD);
  lamp.xIn = 16;
  lamp.zIn = roomD - 18;
  lamp.rotationDeg = 135;

  const cabinet = createFurnitureItem('display-cabinet', roomW, roomD);
  cabinet.xIn = Number((roomW - 18).toFixed(1));
  cabinet.zIn = roomD - 10;
  cabinet.rotationDeg = 180;

  return [chair, lounger, bench, lamp, cabinet];
}

export function createProjectFromTemplate(
  templateId: StarterTemplateId,
  customTitle?: string,
  customRoomWIn?: number,
  customRoomDIn?: number,
): WorkspaceProject {
  const uid = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  if (templateId === 'library-desk') {
    const plan = createLibraryDeskPlan();
    plan.id = uid;
    if (customTitle?.trim()) plan.title = customTitle.trim();
    return {
      id: uid,
      plan,
      finish: { ...DEFAULT_FINISH },
      furniture: createOfficeFurniture(plan.room.widthIn, plan.room.depthIn),
      activePhase: plan.phases.length,
    };
  }

  if (templateId === 'backyard-pool') {
    const plan = createBackyardPoolPlan();
    plan.id = uid;
    if (customTitle?.trim()) plan.title = customTitle.trim();
    return {
      id: uid,
      plan,
      finish: {
        paintId: 'iron-ore',
        paintHex: '#3f454d',
        woodId: 'white-oak',
        woodHex: '#9c6f44',
        hardwareId: 'matte-black',
        hardwareHex: '#222428',
      },
      furniture: createBackyardFurniture(plan.room.widthIn, plan.room.depthIn),
      activePhase: plan.phases.length,
    };
  }

  if (templateId === 'garage-workbench') {
    const plan = parseMarkdownToPlan(GARAGE_MD, 'Garage Workbench');
    plan.id = uid;
    if (customTitle?.trim()) plan.title = customTitle.trim();
    return {
      id: uid,
      plan,
      finish: {
        paintId: 'iron-ore',
        paintHex: '#434341',
        woodId: 'maple',
        woodHex: '#dfc196',
        hardwareId: 'matte-black',
        hardwareHex: '#222428',
      },
      furniture: [],
      activePhase: plan.phases.length,
    };
  }

  if (templateId === 'mudroom-bench') {
    const plan = parseMarkdownToPlan(MUDROOM_MD, 'Mudroom Locker Bench');
    plan.id = uid;
    if (customTitle?.trim()) plan.title = customTitle.trim();
    return {
      id: uid,
      plan,
      finish: {
        paintId: 'evergreen-fog',
        paintHex: '#8b9589',
        woodId: 'white-oak',
        woodHex: '#c29b6c',
        hardwareId: 'brushed-brass',
        hardwareHex: '#c6a252',
      },
      furniture: [],
      activePhase: plan.phases.length,
    };
  }

  // Blank / Custom Room starter
  const wFt = Math.max(6, Math.round((customRoomWIn ?? 156) / 12));
  const dFt = Math.max(6, Math.round((customRoomDIn ?? 180) / 12));
  const title = customTitle?.trim() || 'New DIY Project';
  const plan = parseMarkdownToPlan(
    `# ${title}\n72" W x 72" H x 16" D\nRoom: ${wFt} x ${dFt} ft\n### PHASE 1: Base\n- 2x4 base frame with 3" GRK screws (16x)\n### PHASE 2: Lower Cabinet & Top\n- Cabinet base + wood countertop\n### PHASE 3: Shelves\n- Upper plywood shelves`,
    title,
  );
  plan.id = uid;
  return {
    id: uid,
    plan,
    finish: { ...DEFAULT_FINISH },
    furniture: [],
    activePhase: plan.phases.length,
  };
}

export function createProjectFromPlan(plan: ProjectPlan): WorkspaceProject {
  const uid = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    id: uid,
    plan: { ...plan, id: uid },
    finish: { ...DEFAULT_FINISH },
    furniture: [],
    activePhase: plan.phases.length,
  };
}

export function loadSavedWorkspace(): {
  projects: WorkspaceProject[];
  activeProjectId: string;
} {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem(LEGACY_STORAGE_KEY);
    const isLegacy =
      !localStorage.getItem(STORAGE_KEY) &&
      Boolean(localStorage.getItem(LEGACY_STORAGE_KEY));

    if (raw) {
      const parsed = JSON.parse(raw) as {
        projects?: WorkspaceProject[];
        activeProjectId?: string;
      };
      if (Array.isArray(parsed.projects) && parsed.projects.length > 0) {
        const valid = parsed.projects.filter(
          (p) =>
            p?.id &&
            p?.plan?.room?.walls?.front &&
            p?.plan?.room?.frontWindow &&
            Array.isArray(p?.plan?.shoppingList) &&
            p?.finish?.paintHex,
        );
        if (valid.length > 0) {
          if (
            isLegacy &&
            !valid.some((p) => p.plan.room.environment === 'outdoor')
          ) {
            valid.push(createProjectFromTemplate('backyard-pool'));
          }
          const activeId = valid.some((p) => p.id === parsed.activeProjectId)
            ? parsed.activeProjectId!
            : valid[0].id;
          return { projects: valid, activeProjectId: activeId };
        }
      }
    }
  } catch {
    // ignore corrupt storage
  }
  const library = createProjectFromTemplate('library-desk');
  const pool = createProjectFromTemplate('backyard-pool');
  return { projects: [library, pool], activeProjectId: library.id };
}

export function saveWorkspace(
  projects: WorkspaceProject[],
  activeProjectId: string,
): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ projects, activeProjectId }),
    );
  } catch {
    // ignore storage quota errors
  }
}
