import type { Bounds } from "../../rendering/camera/world.ts";

export const expansionStep = 2;

// A mesma progressão de farm.go vale nas duas bordas.
export function expansionOffer(bounds: Bounds, level: number, notes: number) {
  const width = bounds.maxCol - bounds.minCol + 1;
  const height = bounds.maxRow - bounds.minRow + 1;
  const count = Math.max(0, (width + height - 16) / expansionStep);
  const cost = 5 + count * 2;
  const requiredLevel = (count + 1) * 5;
  return level >= requiredLevel && notes >= cost
    ? { cost, requiredLevel }
    : null;
}
