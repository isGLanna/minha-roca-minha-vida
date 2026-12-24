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

export const isLongAnimal = (kind: string) => longAnimals.has(kind);
function grid(kind: string, rotation: number) {
  const long = isLongAnimal(kind);
  const size = long || smallAnimals.has(kind) ? 3 : 2;
  const vertical = long && rotation % 2 !== 0;
  return {
    size,
    cols: long && !vertical ? 2 : size,
    rows: vertical ? 2 : size,
    vertical,
  };
}

// Slots 0–3 preservam os quadrantes de animais antigos e do pomar.
// A malha de 6 × 6 permite testar interseções exatas entre meios e terços.
export function footprint(slot?: number, kind = "", rotation = 0) {
  if (slot === undefined) return { x: 0, y: 0, width: 6, height: 6 };
  if (slot < 4)
    return {
      x: (slot % 2) * 3,
      y: Math.floor(slot / 2) * 3,
      width: 3,
      height: 3,
    };
  const { vertical } = grid(kind, rotation);
  return {
    x: ((slot - 4) % 3) * 2,
    y: Math.floor((slot - 4) / 3) * 2,
    width: isLongAnimal(kind) && !vertical ? 4 : 2,
    height: vertical ? 4 : 2,
  };
}

export function slotAt(kind: string, u: number, v: number, rotation = 0) {
  const { size, cols, rows } = grid(kind, rotation);
  const x = Math.max(0, Math.min(cols - 1, Math.floor(u * cols)));
  const y = Math.max(0, Math.min(rows - 1, Math.floor(v * rows)));
  return (size === 3 ? 4 : 0) + x + size * y;
}

export function stepSlot(
  cell: Cell,
  kind: string,
  dx: number,
  dy: number,
  rotation = 0,
): Cell {
  const { size, cols, rows } = grid(kind, rotation);
  const offset = size === 3 ? 4 : 0,
    slot =
      (cell.slot !== undefined && cell.slot >= 4 === (offset === 4)
        ? cell.slot
        : slotAt(kind, 0.5, 0.5, rotation)) - offset;
  const x = (slot % size) + dx,
    y = Math.floor(slot / size) + dy;
  return {
    col: cell.col + Math.floor(x / cols),
    row: cell.row + Math.floor(y / rows),
    slot: offset + ((x + cols) % cols) + ((y + rows) % rows) * size,
  };
}

export function fits(
  kind: string,
  cell: Cell,
  plots: ReadonlyMap<string, unknown>,
  objects: ReadonlyMap<string, WorldObject>,
  except?: string,
  rotation = 0,
) {
  const key = `${cell.col},${cell.row}`;
  if (
    plots.has(key) ||
    cell.slot === undefined ||
    cell.slot >= 4 !== (grid(kind, rotation).size === 3)
  )
    return false;
  const a = footprint(cell.slot, kind, rotation);
  if (a.x + a.width > 6 || a.y + a.height > 6 || a.x < 0 || a.y < 0)
    return false;
  const first = objects.get(key);
  if (!first) return true;
  if (!objects.has(`${key},${first.slot ?? 0}`)) return false;
  for (let i = 0; i <= 12; i++) {
    const other = objects.get(`${key},${i}`);
    if (!other || other.id === except) continue;
    const b = footprint(i, other.kind, other.rotation);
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
