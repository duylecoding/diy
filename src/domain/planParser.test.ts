import { describe, expect, it } from 'vitest';
import { DEFAULT_FINISH } from './palettes';
import { exportPlanToMarkdown } from './planExporter';
import { parseMarkdownToPlan } from './planParser';

describe('parseMarkdownToPlan', () => {
  it('parses a custom DIY markdown plan with room dimensions, phases, and screws', () => {
    const md = `
# Garage Storage Workbench
96" W x 84" H x 24" D
Room: 13 x 15 ft
### PHASE 1: Base Framing
- 2x4 frame with 3" GRK T25 screws (24x)
### PHASE 2: Cabinets & Countertop
- Lower cabinets + butcher block desk top
### PHASE 3: Upper Shelves
- Plywood shelves
`;
    const plan = parseMarkdownToPlan(md, 'garage.md');
    expect(plan.title).toBe('Garage Storage Workbench');
    expect(plan.widthIn).toBe(96);
    expect(plan.heightIn).toBe(84);
    expect(plan.maxDepthIn).toBe(24);
    expect(plan.room.widthIn).toBe(156);
    expect(plan.room.depthIn).toBe(180);
    expect(plan.phases).toHaveLength(3);
    expect(plan.parts.length).toBeGreaterThan(5);
    expect(plan.fasteners.length).toBeGreaterThan(0);
  });

  it('recognizes the Built-In Library Desk manual and preserves full assembly fidelity', () => {
    const md = `# Built-In Library Desk: Store Checklist\nRoom: 13 x 15 ft\nHampton Bay + Walnut`;
    const plan = parseMarkdownToPlan(md, 'library.md');
    expect(plan.assemblies.length).toBe(11);
    expect(plan.room.widthIn).toBe(156);
    expect(plan.room.depthIn).toBe(180);

    const exported = exportPlanToMarkdown(plan, DEFAULT_FINISH);
    expect(exported).toContain('# Built-In Library Desk');
    expect(exported).toContain('Fastener & Screw Schedule');
  });
});
