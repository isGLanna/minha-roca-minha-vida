import type { Cell, WorldObject } from "./model.ts";

const longAnimals = new Set([
  "vaca",
  "nelore",
  "holandesa",
  "boi",
  "cavalo",
  "egua",
]);
const smallAnimals = new Set([
  "galinha",
  "galinha-branca",
  "pintinho",
  "bezerro",
  "potro",
  "leitao",
  "cordeiro",
]);

function gridSize(kind: string) {
  return longAnimals.has(kind) || smallAnimals.has(kind) ? 3 : 2;
}

// Slots 0–3 preservam os quadrantes de animais antigos e do pomar.
// A malha de 6 × 6 permite testar interseções exatas entre meios e terços.
export function footprint(slot?: number, kind = "") {
  if (slot === undefined) return { x: 0, y: 0, width: 6, height: 6 };
  if (slot < 4)
    return {
      x: (slot % 2) * 3,
      y: Math.floor(slot / 2) * 3,
      width: 3,
      height: 3,
    };
  return {
    x: ((slot - 4) % 3) * 2,
    y: Math.floor((slot - 4) / 3) * 2,
    width: longAnimals.has(kind) ? 4 : 2,
    height: 2,
  };
}

export function slotAt(kind: string, u: number, v: number) {
  const size = gridSize(kind);
  const cols = size - (longAnimals.has(kind) ? 1 : 0);
  const x = Math.max(0, Math.min(cols - 1, Math.floor(u * cols)));
  const y = Math.max(0, Math.min(size - 1, Math.floor(v * size)));
  return (size === 3 ? 4 : 0) + x + size * y;
}

export function stepSlot(
  cell: Cell,
  kind: string,
  dx: number,
  dy: number,
): Cell {
  const size = gridSize(kind),
    cols = size - (longAnimals.has(kind) ? 1 : 0);
  const offset = size === 3 ? 4 : 0,
    slot =
      (cell.slot !== undefined && cell.slot >= 4 === (offset === 4)
        ? cell.slot
        : slotAt(kind, 0.5, 0.5)) - offset;
  const x = (slot % size) + dx,
    y = Math.floor(slot / size) + dy;
  return {
    col: cell.col + Math.floor(x / cols),
    row: cell.row + Math.floor(y / size),
    slot: offset + ((x + cols) % cols) + ((y + size) % size) * size,
  };
}

export function fits(
  kind: string,
  cell: Cell,
  plots: ReadonlyMap<string, unknown>,
  objects: ReadonlyMap<string, WorldObject>,
  except?: string,
) {
  const key = `${cell.col},${cell.row}`;
  if (
    plots.has(key) ||
    cell.slot === undefined ||
    cell.slot >= 4 !== (gridSize(kind) === 3)
  )
    return false;
  const a = footprint(cell.slot, kind);
  if (a.x + a.width > 6 || a.y + a.height > 6 || a.x < 0 || a.y < 0)
    return false;
  const first = objects.get(key);
  if (!first) return true;
  if (!objects.has(`${key},${first.slot ?? 0}`)) return false;
  for (let i = 0; i <= 12; i++) {
    const other = objects.get(`${key},${i}`);
    if (!other || other.id === except) continue;
    const b = footprint(i, other.kind);
    if (
      a.x < b.x + b.width &&
      b.x < a.x + a.width &&
      a.y < b.y + b.height &&
      b.y < a.y + a.height
    )
      return false;
  }
  return true;
}
