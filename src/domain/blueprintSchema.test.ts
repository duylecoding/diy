import { describe, expect, it } from 'vitest';
import { buildNewProjectAiPrompt } from './aiPromptBuilder';
import {
  compileBlockPlanJson,
  extractBlockPlanJson,
} from './blueprintSchema';

describe('blueprintSchema compiler & validator', () => {
  it('compiles a fenced ```blockplan hybrid blueprint with modules and raw blocks 1-to-1', () => {
    const aiReply = `
Here is your custom media wall plan!

\`\`\`blockplan
{
  "schemaVersion": "1.0",
  "title": "Living Room Media Wall",
  "finish": { "paintHex": "#2f3d4c", "woodHex": "#c29b6c" },
  "room": {
    "widthIn": 144,
    "depthIn": 168,
    "heightIn": 108,
    "walls": {
      "back": { "style": "wood-slats", "colorHex": "#a97447" },
      "left": { "style": "drywall", "colorHex": "#e8e2d6" },
      "right": { "style": "drywall", "colorHex": "#e8e2d6" },
      "front": { "style": "drywall", "colorHex": "#e8e2d6" }
    }
  },
  "modules": [
    { "kind": "shaker_cabinet", "name": "Left Credenza", "phase": 1, "x": 12, "y": 0, "z": 0, "w": 36, "h": 24, "d": 16 },
    { "kind": "floating_shelf", "name": "Upper TV Shelf", "phase": 2, "x": 48, "y": 72, "z": 0, "w": 48, "h": 2, "d": 10 }
  ],
  "blocks": [
    { "name": "Center Oak Bench", "assembly": "Center", "phase": 1, "role": "wood", "x": 48, "y": 24, "z": 0, "w": 48, "h": 1.5, "d": 16 }
  ]
}
\`\`\`
`;

    const extracted = extractBlockPlanJson(aiReply);
    expect(extracted).not.toBeNull();

    const result = compileBlockPlanJson(extracted!);
    expect(result.errors).toHaveLength(0);
    expect(result.project).toBeDefined();
    expect(result.project?.plan.title).toBe('Living Room Media Wall');
    expect(result.project?.finish.paintHex).toBe('#2f3d4c');
    expect(result.project?.plan.room.walls.back.style).toBe('wood-slats');
    // shaker_cabinet (5 parts) + floating_shelf (2 parts) + 1 raw block = 8 parts
    expect(result.project?.plan.parts).toHaveLength(8);
  });

  it('returns clear validation errors for invalid dimensions or missing fields', () => {
    const bad = compileBlockPlanJson(
      JSON.stringify({
        modules: [{ kind: 'bookcase', name: 'Bad Box', x: 0, y: 0, z: 0, w: -5, h: 20, d: 10 }],
      }),
    );
    expect(bad.project).toBeUndefined();
    expect(bad.errors.length).toBeGreaterThanOrEqual(2);
    expect(bad.errors.join(' ')).toContain('title');
    expect(bad.errors.join(' ')).toContain('invalid w/h/d');
  });

  it('builds a guided AI prompt with user inputs and schema spec', () => {
    const prompt = buildNewProjectAiPrompt({
      projectGoal: 'Mudroom bench with 4 cubbies',
      roomWidthFt: '10',
      roomDepthFt: '12',
      ceilingHeightFt: '9',
      wallAndFloor: 'White drywall, tile floor',
      doorsAndWindows: 'Door on left wall',
      colorsAndStyle: 'Navy blue + white oak',
    });
    expect(prompt).toContain('Mudroom bench with 4 cubbies');
    expect(prompt).toContain('10 ft wide × 12 ft deep × 9 ft ceiling');
    expect(prompt).toContain('```blockplan');
  });
});
