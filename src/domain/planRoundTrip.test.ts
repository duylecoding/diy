import { describe, expect, it } from 'vitest';
import { createFurnitureItem } from './furnitureCatalog';
import { exportWorkspaceToMarkdown } from './planExporter';
import { parseMarkdownToWorkspace } from './planParser';
import { createProjectFromTemplate } from './projectStore';

describe('Markdown export -> fresh session import round-trip', () => {
  it('preserves moved furniture, custom colors, wall styles, room dimensions, and checklists', () => {
    const original = createProjectFromTemplate('library-desk', 'My Custom Office');

    // 1. Customize colors
    original.finish = {
      paintId: 'custom',
      paintHex: '#1e5b73',
      woodId: 'custom',
      woodHex: '#8a5a32',
      hardwareId: 'brushed-brass',
      hardwareHex: '#c6a252',
    };

    // 2. Customize room dimensions, walls, floor, window shade, and door
    original.plan.room = {
      ...original.plan.room,
      widthIn: 156,
      depthIn: 192,
      heightIn: 132,
      rightDoorDistanceFromBackIn: 19.5,
      rightDoorDouble: true,
      floorStyle: 'oak',
      floorColorHex: '#b88c5a',
      frontWindow: {
        enabled: true,
        widthIn: 64,
        heightIn: 70,
        sillHeightIn: 26,
        shadeClosed: 0.75,
      },
      walls: {
        back: { style: 'drywall', colorHex: '#e8e2d6' },
        left: { style: 'wood-slats', colorHex: '#9c6639' },
        right: { style: 'board-batten', colorHex: '#d5d2c9' },
        front: { style: 'drywall', colorHex: '#f0ece3' },
      },
    };

    // 3. Move existing furniture around & add a new sofa
    original.furniture[0] = {
      ...original.furniture[0],
      xIn: 72.5,
      zIn: 52.25,
      rotationDeg: 225,
      colorHex: '#2c3e50',
    };
    const sofa = createFurnitureItem('sofa', 156, 192);
    sofa.xIn = 95;
    sofa.zIn = 140;
    sofa.rotationDeg = 90;
    original.furniture.push(sofa);

    // 4. Check off shopping & tool items and set active phase
    original.plan.shoppingList[0].checked = true;
    original.plan.toolsRequired[1].owned = false;
    original.activePhase = 3;

    // Export to Markdown
    const exportedMd = exportWorkspaceToMarkdown(original);
    expect(exportedMd).toContain('# My Custom Office — Updated Build Plan');
    expect(exportedMd).toContain('wood-slats');
    expect(exportedMd).toContain('## Room Furniture Layout');

    // Import into a brand-new fresh session
    const reimported = parseMarkdownToWorkspace(exportedMd, 'exported.md');

    // Verify fresh session ID but 100% identical specs
    expect(reimported.id).not.toBe(original.id);
    expect(reimported.plan.title).toBe('My Custom Office');
    expect(reimported.finish).toEqual(original.finish);
    expect(reimported.plan.room).toEqual(original.plan.room);
    expect(reimported.furniture).toEqual(original.furniture);
    expect(reimported.activePhase).toBe(3);
    expect(reimported.plan.shoppingList[0].checked).toBe(true);
    expect(reimported.plan.toolsRequired[1].owned).toBe(false);
    expect(reimported.plan.parts.length).toBe(original.plan.parts.length);
  });
});
