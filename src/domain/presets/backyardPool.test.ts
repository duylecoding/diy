import { describe, expect, it } from 'vitest';
import { createProjectFromTemplate } from '../projectStore';
import { evaluateRoomFit, validateFasteners } from '../validation';
import { createBackyardPoolPlan } from './backyardPool';
import { createLibraryDeskPlan } from './libraryDesk';

describe('Backyard Pool & Restoration preset', () => {
  it('builds a valid outdoor pool plan with house, waterfall, pergola, junipers, and native beds', () => {
    const plan = createBackyardPoolPlan();
    expect(plan.room.environment).toBe('outdoor');
    expect(plan.phases).toHaveLength(4);
    expect(plan.parts.some((p) => p.role === 'water')).toBe(true);
    expect(plan.parts.filter((p) => p.assemblyId === 'taylor-junipers' && p.role === 'foliage')).toHaveLength(10);
    expect(plan.parts.filter((p) => p.id.startsWith('red-yucca-base-'))).toHaveLength(10);
    expect(plan.parts.filter((p) => p.id.startsWith('yaupon-holly-'))).toHaveLength(6);
    expect(plan.parts.filter((p) => p.id.startsWith('dwarf-palmetto-'))).toHaveLength(5);
    expect(plan.parts.filter((p) => p.id.startsWith('bollard-lamp-'))).toHaveLength(9);

    const fit = evaluateRoomFit(plan);
    expect(fit.issues).toHaveLength(0);
    expect(fit.fitsWidth).toBe(true);
    expect(fit.fitsDepth).toBe(true);
    expect(fit.doorClearsOuterBay).toBe(true);
  });

  it('creates a standalone backyard-pool workspace project with outdoor deck furniture', () => {
    const proj = createProjectFromTemplate('backyard-pool');
    expect(proj.plan.room.environment).toBe('outdoor');
    expect(proj.furniture.some((f) => f.kind === 'pool-lounger')).toBe(true);
    expect(proj.furniture.some((f) => f.kind === 'patio-dining-set')).toBe(true);
    expect(proj.furniture.some((f) => f.kind === 'planter-pot')).toBe(true);
  });
});

describe('Updated Built-In Library Desk preset (latest PDF)', () => {
  it('includes corner scrap blocks, rear birch spacers, upper center cleats, and header spacer blocks with zero errors', () => {
    const plan = createLibraryDeskPlan();
    expect(plan.parts.some((p) => p.id === 'base-left-corner-block')).toBe(true);
    expect(plan.parts.some((p) => p.id === 'cab-left-spacer-rear')).toBe(true);
    expect(plan.parts.some((p) => p.id === 'wall-outlet-kneehole')).toBe(true);
    expect(plan.parts.some((p) => p.id === 'upper-center-0-cleat-0')).toBe(true);
    expect(plan.parts.filter((p) => p.id.startsWith('header-spacer-'))).toHaveLength(4);
    expect(plan.toolsRequired.some((t) => t.id === 'tool-multitool')).toBe(true);
    expect(plan.toolsRequired.some((t) => t.id === 'tool-countersink')).toBe(true);

    const warnings = validateFasteners(plan.fasteners);
    expect(warnings.filter((w) => w.severity === 'error')).toHaveLength(0);

    const fit = evaluateRoomFit(plan);
    expect(fit.issues).toHaveLength(0);
  });
});
