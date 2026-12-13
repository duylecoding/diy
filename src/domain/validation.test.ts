import { describe, expect, it } from 'vitest';
import { createLibraryDeskPlan } from './presets/libraryDesk';
import { evaluateRoomFit, formatFeetInches, validateFasteners } from './validation';

describe('validateFasteners', () => {
  it('passes all default Library Desk fasteners with zero errors', () => {
    const plan = createLibraryDeskPlan();
    const warnings = validateFasteners(plan.fasteners);
    expect(warnings.filter((w) => w.severity === 'error')).toHaveLength(0);
  });

  it('flags poke-through error when bottom header trim screw is changed to 2"', () => {
    const plan = createLibraryDeskPlan();
    const mutated = plan.fasteners.map((f) =>
      f.id === 'fast-header-bottom-trim' ? { ...f, lengthIn: 2.0 } : f,
    );
    const warnings = validateFasteners(mutated);
    const err = warnings.find((w) => w.fastenerId === 'fast-header-bottom-trim');
    expect(err).toBeDefined();
    expect(err?.severity).toBe('error');
    expect(err?.message).toContain('poke-through');
  });
});

describe('evaluateRoomFit', () => {
  it('confirms default Library Desk fits cleanly with 1.25" door clearance', () => {
    const plan = createLibraryDeskPlan();
    const report = evaluateRoomFit(plan);
    expect(report.fitsWidth).toBe(true);
    expect(report.fitsHeight).toBe(true);
    expect(report.doorClearsOuterBay).toBe(true);
    expect(report.doorClearanceIn).toBe(1.25);
    expect(report.issues).toHaveLength(0);
  });

  it('detects collisions when room shrinks to 10x12 with low ceiling and tight door', () => {
    const plan = createLibraryDeskPlan();
    plan.room.widthIn = 120;
    plan.room.heightIn = 108;
    plan.room.rightDoorDistanceFromBackIn = 14.5;
    const report = evaluateRoomFit(plan);
    expect(report.fitsWidth).toBe(false);
    expect(report.fitsHeight).toBe(false);
    expect(report.doorClearsOuterBay).toBe(false);
    expect(report.issues.length).toBeGreaterThanOrEqual(3);
  });

  it('formats inches into feet and inches cleanly', () => {
    expect(formatFeetInches(156)).toBe(`13' 0"`);
    expect(formatFeetInches(126.5)).toBe(`10' 6.5"`);
    expect(formatFeetInches(9.5)).toBe(`9.5"`);
  });
});
