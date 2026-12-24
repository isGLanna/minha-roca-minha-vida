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
