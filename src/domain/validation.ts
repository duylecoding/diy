import type {
  FastenerJoint,
  FastenerWarning,
  ProjectPlan,
  RoomFitReport,
} from './types';

export function validateFasteners(
  fasteners: FastenerJoint[],
): FastenerWarning[] {
  const warnings: FastenerWarning[] = [];

  for (const joint of fasteners) {
    if (joint.lengthIn > joint.maxSafeDepthIn + 0.01) {
      const overshoot = (joint.lengthIn - joint.maxSafeDepthIn).toFixed(2);
      warnings.push({
        fastenerId: joint.id,
        assemblyId: joint.assemblyId,
        severity: 'error',
        message: `${joint.label}: ${joint.lengthIn}" screw exceeds ${joint.maxSafeDepthIn}" safe depth by ${overshoot}" (poke-through risk!).`,
      });
    } else if (joint.lengthIn < joint.maxSafeDepthIn * 0.45 && joint.maxSafeDepthIn >= 2) {
      warnings.push({
        fastenerId: joint.id,
        assemblyId: joint.assemblyId,
        severity: 'warning',
        message: `${joint.label}: ${joint.lengthIn}" screw may have shallow bite into ${joint.maxSafeDepthIn}" joint.`,
      });
    }
  }

  return warnings;
}

export function evaluateRoomFit(plan: ProjectPlan): RoomFitReport {
  const { room } = plan;
  const isOutdoor = room.environment === 'outdoor';
  const widthGapIn = Number((room.widthIn - plan.widthIn).toFixed(2));
  const ceilingGapIn = isOutdoor
    ? 0
    : Number((room.heightIn - plan.heightIn).toFixed(2));
  const fitsWidth = widthGapIn >= -0.01;
  const fitsHeight = isOutdoor ? true : ceilingGapIn >= -0.01;
  const fitsDepth = isOutdoor
    ? room.depthIn >= plan.maxDepthIn - 0.01
    : room.depthIn >= plan.maxDepthIn + 30;

  // Outer bay depth is typically 15.75" (or maxDepthIn - 2" if desk juts out)
  const outerBayDepth = Math.min(plan.maxDepthIn, 15.75);
  const doorClearanceIn = isOutdoor
    ? 0
    : Number((room.rightDoorDistanceFromBackIn - outerBayDepth).toFixed(2));
  const doorClearsOuterBay = isOutdoor ? true : doorClearanceIn >= 0.5;

  const roomArea = Math.max(1, room.widthIn * room.depthIn);
  const projectArea = plan.widthIn * plan.maxDepthIn;
  const floorFootprintPct = Number(((projectArea / roomArea) * 100).toFixed(1));

  const issues: string[] = [];
  if (!fitsWidth) {
    issues.push(
      `Project width (${plan.widthIn}") exceeds ${isOutdoor ? 'lot' : 'room'} width (${room.widthIn}") by ${Math.abs(widthGapIn)}".`,
    );
  }
  if (!fitsHeight) {
    issues.push(
      `Project height (${plan.heightIn}") exceeds ceiling (${room.heightIn}") by ${Math.abs(ceilingGapIn)}".`,
    );
  }
  if (!fitsDepth) {
    issues.push(
      isOutdoor
        ? `Project depth (${plan.maxDepthIn}") exceeds lot depth (${room.depthIn}").`
        : `Room depth (${room.depthIn}") leaves less than 30" walkway in front of ${plan.maxDepthIn}" desk.`,
    );
  }
  if (!doorClearsOuterBay) {
    issues.push(
      `Right door frame (${room.rightDoorDistanceFromBackIn}" from back wall) collides with outer bay (${outerBayDepth}" D) — clearance is ${doorClearanceIn}".`,
    );
  }

  return {
    fitsWidth,
    fitsHeight,
    fitsDepth,
    doorClearsOuterBay,
    doorClearanceIn,
    widthGapIn,
    ceilingGapIn,
    floorFootprintPct,
    issues,
  };
}

export function formatFeetInches(inches: number): string {
  const sign = inches < 0 ? '-' : '';
  const abs = Math.abs(inches);
  const feet = Math.floor(abs / 12);
  const rem = Number((abs - feet * 12).toFixed(2));
  if (feet === 0) return `${sign}${rem}"`;
  return `${sign}${feet}' ${rem}"`;
}
