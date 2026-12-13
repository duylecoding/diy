import { getScrewById, PAINT_SWATCHES, WOOD_SWATCHES } from './palettes';
import type { WorkspaceProject } from './projectStore';
import type { FinishSelection, ProjectPlan } from './types';
import { evaluateRoomFit, formatFeetInches, validateFasteners } from './validation';

export const STATE_BLOCK_START = '<!-- blockplan-state:v1';
export const STATE_BLOCK_END = '-->';

export function exportPlanToMarkdown(
  plan: ProjectPlan,
  finish: FinishSelection,
): string {
  const paint =
    PAINT_SWATCHES.find((s) => s.id === finish.paintId)?.name ?? finish.paintHex;
  const wood =
    WOOD_SWATCHES.find((s) => s.id === finish.woodId)?.name ?? finish.woodHex;
  const warnings = validateFasteners(plan.fasteners);
  const fit = evaluateRoomFit(plan);

  const lines: string[] = [
    `# ${plan.title} — Updated Build Plan`,
    '',
    `**Dimensions:** \`${plan.widthIn}"\` W × \`${plan.heightIn}"\` H × \`${plan.maxDepthIn}"\` max D`,
    `**Finishes:** Paint: **${paint}** (\`${finish.paintHex}\`) · Wood: **${wood}** (\`${finish.woodHex}\`) · Hardware: \`${finish.hardwareHex}\``,
    `**Room Envelope:** ${formatFeetInches(plan.room.widthIn)} W × ${formatFeetInches(plan.room.depthIn)} D × ${formatFeetInches(plan.room.heightIn)} H (Footprint: ${fit.floorFootprintPct}%)`,
    `**Walls:** Back: ${plan.room.walls.back.style} (\`${plan.room.walls.back.colorHex}\`) · Left: ${plan.room.walls.left.style} (\`${plan.room.walls.left.colorHex}\`) · Right: ${plan.room.walls.right.style} (\`${plan.room.walls.right.colorHex}\`) · Front: ${plan.room.walls.front.style} (\`${plan.room.walls.front.colorHex}\`)`,
    `**Floor:** ${plan.room.floorStyle} (\`${plan.room.floorColorHex}\`)`,
    '',
  ];

  if (fit.issues.length > 0 || warnings.length > 0) {
    lines.push('## Validation Alerts');
    fit.issues.forEach((issue) => lines.push(`- [ROOM] ${issue}`));
    warnings.forEach((w) =>
      lines.push(`- [SCREW ${w.severity.toUpperCase()}] ${w.message}`),
    );
    lines.push('');
  }

  lines.push('## Fastener & Screw Schedule');
  for (const f of plan.fasteners) {
    const spec = getScrewById(f.screwTypeId);
    lines.push(
      `- **${f.label}** (Phase ${f.phase}): \`${f.count}×\` ${spec.label} (\`${f.lengthIn}"\`, max safe depth \`${f.maxSafeDepthIn}"\`)`,
    );
  }
  lines.push('');

  lines.push('## Cut List by Assembly');
  for (const asm of plan.assemblies) {
    const asmParts = plan.parts.filter((p) => p.assemblyId === asm.id);
    lines.push(`### ${asm.name} (Phase ${asm.phase})`);
    for (const p of asmParts) {
      lines.push(
        `- ${p.name}: \`${p.size[0]}" W × ${p.size[1]}" H × ${p.size[2]}" D\` — *${p.materialLabel}*`,
      );
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function exportWorkspaceToMarkdown(project: WorkspaceProject): string {
  const baseMd = exportPlanToMarkdown(project.plan, project.finish);
  const extra: string[] = [];

  if (project.furniture.length > 0) {
    extra.push('## Room Furniture Layout');
    for (const item of project.furniture) {
      extra.push(
        `- **${item.name}** (\`${item.kind}\`): X=\`${item.xIn}"\`, Z=\`${item.zIn}"\`, Rot=\`${item.rotationDeg}°\`, Color=\`${item.colorHex}\``,
      );
    }
    extra.push('');
  }

  const snapshot = JSON.stringify({
    plan: { ...project.plan, sourceMarkdown: undefined },
    finish: project.finish,
    furniture: project.furniture,
    activePhase: project.activePhase,
  });

  return [
    baseMd,
    ...extra,
    STATE_BLOCK_START,
    snapshot,
    STATE_BLOCK_END,
    '',
  ].join('\n');
}
