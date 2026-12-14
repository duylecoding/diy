import type { WorkspaceProject } from './projectStore';

export interface NewProjectPromptInputs {
  projectGoal: string;
  roomWidthFt: string;
  roomDepthFt: string;
  ceilingHeightFt: string;
  wallAndFloor: string;
  doorsAndWindows: string;
  colorsAndStyle: string;
}

const SCHEMA_SPEC = `At the end of your response, include ONE fenced \`\`\`blockplan JSON block following this exact schema (all dimensions in INCHES; origin [0,0,0] = left wall, floor, back drywall):

\`\`\`blockplan
{
  "schemaVersion": "1.0",
  "title": "Project Title",
  "finish": {
    "paintHex": "#4f6272",
    "woodHex": "#6e472b",
    "hardwareHex": "#222428"
  },
  "room": {
    "widthIn": 156,
    "depthIn": 180,
    "heightIn": 108,
    "floorStyle": "carpet",
    "floorColorHex": "#cbbca8",
    "rightDoorDistanceFromBackIn": 17,
    "rightDoorDouble": false,
    "frontWindow": { "enabled": true, "widthIn": 60, "heightIn": 64, "sillHeightIn": 28, "shadeClosed": 0.3 },
    "walls": {
      "back": { "style": "drywall", "colorHex": "#e8e2d6" },
      "left": { "style": "drywall", "colorHex": "#e8e2d6" },
      "right": { "style": "drywall", "colorHex": "#e8e2d6" },
      "front": { "style": "drywall", "colorHex": "#e8e2d6" }
    }
  },
  "phases": [
    { "number": 1, "title": "Base & Framing", "summary": "Short phase summary" }
  ],
  "modules": [
    { "kind": "base_plinth", "name": "Left Base", "phase": 1, "x": 3, "y": 0, "z": 0, "w": 30, "h": 5.5, "d": 14 },
    { "kind": "shaker_cabinet", "name": "Left Cabinet", "phase": 2, "x": 3, "y": 5.5, "z": 0, "w": 30, "h": 24, "d": 15 },
    { "kind": "desk_slab", "name": "Walnut Desktop", "phase": 2, "x": 33, "y": 29.5, "z": 0, "w": 60, "h": 1.5, "d": 17.75, "cableFlapDepth": 3.25 },
    { "kind": "bookcase", "name": "Left Bookcase", "phase": 3, "x": 3, "y": 31, "z": 0, "w": 30, "h": 72, "d": 11.25, "shelfCount": 5 },
    { "kind": "floating_shelf", "name": "Accent Shelf", "phase": 3, "x": 36, "y": 64, "z": 0, "w": 54, "h": 2, "d": 10 },
    { "kind": "craftsman_header", "name": "Top Header", "phase": 4, "x": 0, "y": 103, "z": 11, "w": 96, "h": 5, "d": 1.5 }
  ],
  "blocks": [
    { "name": "Optional Custom Board", "assembly": "Custom", "phase": 2, "role": "wood", "material": "3/4\\" Plywood", "x": 0, "y": 0, "z": 0, "w": 12, "h": 12, "d": 12 }
  ],
  "shoppingList": [
    { "id": "s1", "phase": 1, "aisle": "Lumber", "name": "2x4 x 8ft SPF", "qty": "4 boards", "estCost": "$20" }
  ],
  "toolsRequired": [
    { "id": "t1", "phases": [1, 2], "name": "Drill + Impact Driver", "owned": true }
  ]
}
\`\`\`

Rules:
- Allowed module kinds: base_plinth, shaker_cabinet, bookcase, desk_slab, floating_shelf, craftsman_header, wall_filler.
- Allowed wall styles: drywall, wood-slats, board-batten, transparent.
- Allowed floor styles: carpet, oak, walnut, grid, turf, concrete.
- Allowed room environments: indoor (default), outdoor (open sky yard/pool with no indoor walls/ceiling).
- Allowed block roles: paint, wood, framing, plywood_raw, hardware, trim, back_panel, water, concrete, stone, turf, foliage, mulch, gravel, roof, glass, light_fixture.
- Optional block fields: shape ("box" | "cylinder" | "cone"), colorHex ("#RRGGBB").
- Double-check that all x/y/z coordinates line up cleanly with zero unintentional overlaps.`;

export function buildNewProjectAiPrompt(inputs: NewProjectPromptInputs): string {
  const goal =
    inputs.projectGoal.trim() || 'Custom built-in wall unit / DIY furniture';
  const wFt = inputs.roomWidthFt.trim() || '13';
  const dFt = inputs.roomDepthFt.trim() || '15';
  const hFt = inputs.ceilingHeightFt.trim() || '9';
  const walls =
    inputs.wallAndFloor.trim() || 'Warm off-white drywall, beige carpet';
  const openings =
    inputs.doorsAndWindows.trim() ||
    'Right wall door (17" open clearance from back wall), front wall window';
  const colors =
    inputs.colorsAndStyle.trim() ||
    'Storm Cloud blue cabinets, Walnut wood top, matte black hardware';

  return [
    `I am planning a DIY project and want to visualize it 1-to-1 in my 3D BlockPlan viewer.`,
    ``,
    `**My Project:** ${goal}`,
    `**Room Size:** ${wFt} ft wide × ${dFt} ft deep × ${hFt} ft ceiling`,
    `**Walls & Floor:** ${walls}`,
    `**Doors, Windows & Clearances:** ${openings}`,
    `**Colors & Finishes:** ${colors}`,
    ``,
    `Please create a phase-by-phase build plan, shopping list, and tools list.`,
    SCHEMA_SPEC,
  ].join('\n');
}

export function buildEditProjectAiPrompt(
  project: WorkspaceProject,
  changeRequest: string,
): string {
  const compactCurrent = JSON.stringify(
    {
      title: project.plan.title,
      finish: project.finish,
      room: project.plan.room,
      phases: project.plan.phases,
      blocks: project.plan.parts
        .filter((p) => p.role !== 'stud')
        .map((p) => ({
          name: p.name,
          assembly: p.assemblyId,
          phase: p.phase,
          role: p.role,
          material: p.materialLabel,
          x: p.position[0],
          y: p.position[1],
          z: p.position[2],
          w: p.size[0],
          h: p.size[1],
          d: p.size[2],
        })),
      furniture: project.furniture,
      shoppingList: project.plan.shoppingList,
      toolsRequired: project.plan.toolsRequired,
    },
    null,
    2,
  );

  return [
    `Here is my current 3D BlockPlan DIY project. Please apply these changes:`,
    ``,
    `**Requested Changes:** ${changeRequest.trim() || '[Describe what you want to change here]'}`,
    ``,
    `Return the updated plan using the exact \`\`\`blockplan JSON format below so I can paste it right back into my 3D viewer.`,
    SCHEMA_SPEC,
    ``,
    `**Current Project Snapshot:**`,
    '```json',
    compactCurrent,
    '```',
  ].join('\n');
}
