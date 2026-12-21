import type { WorldObject } from "./model.ts";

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
