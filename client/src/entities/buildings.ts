import type { Cell, WorldObject } from "./model.ts";

export function extension(cell: Cell, rotation = 0) {
  const alongRow = rotation === 1 || rotation === 2;
  return {
    col: cell.col + (alongRow ? 0 : 1),
    row: cell.row + (alongRow ? 1 : 0),
  };
}

export function extraCells({ col, row }: Cell, piece: WorldObject) {
  return piece.kind === "curral"
    ? [
        { col: col + 1, row },
        { col, row: row + 1 },
        { col: col + 1, row: row + 1 },
      ]
    : [extension({ col, row }, piece.rotation)];
}

const buildings = new Set([
  "cabana",
  "galinheiro",
  "celeiro",
  "estabulo",
  "curral",
  "moinho",
  "oficina",
  "poco",
]);

export function isBuilding(value: WorldObject) {
  return buildings.has(value.kind) && !value.production;
}

export function shelterCapacity(value?: WorldObject) {
  if (
    !value ||
    !["galinheiro", "curral", "celeiro", "estabulo"].includes(value.kind)
  )
    return 0;
  return 9 * (value.wide ? 1 + extraCells(value, value).length : 1);
}

export function occupancy(value: WorldObject) {
  return (
    value.residents?.reduce((sum, animal) => sum + animal.quantity, 0) ?? 0
  );
}

export function storedCycles(animal: WorldObject, now: number) {
  const p = animal.production;
  if (!p || p.cooldownSeconds <= 0) return 0;
  const elapsed = now - Date.parse(p.readyAt);
  return elapsed >= 0
    ? Math.min(3, 1 + Math.floor(elapsed / (1000 * p.cooldownSeconds)))
    : 0;
}
