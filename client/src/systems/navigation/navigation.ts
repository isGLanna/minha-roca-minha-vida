import type { Bounds, Cell, WorldObject } from "../../entities/model.ts";

type Obstacles = ReadonlyMap<string, Pick<WorldObject, "blocking">>;
type SearchNode = { point: Cell; cost: number; priority: number };

export const keyOf = ({ col, row }: Cell) => `${col},${row}`;
export const isInside = (p: Cell, b: Bounds) =>
  p.col >= b.minCol &&
  p.col <= b.maxCol &&
  p.row >= b.minRow &&
  p.row <= b.maxRow;
const axes = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
const adjacent = (p: Cell, step: number) =>
  axes.map(([x, y]) => ({ col: p.col + x * step, row: p.row + y * step }));

export function walkable(
  point: Cell,
  bounds: Bounds,
  blocked: ReadonlySet<string>,
  objects: Obstacles,
) {
  if (!isInside(point, bounds)) return false;
  if (Number.isInteger(point.col) && Number.isInteger(point.row))
    return !blocked.has(keyOf(point));
  // A área de apoio de uma construção ocupa sua célula até as bordas.
  for (let col = Math.floor(point.col); col <= Math.ceil(point.col); col++)
    for (let row = Math.floor(point.row); row <= Math.ceil(point.row); row++) {
      const key = `${col},${row}`;
      if (blocked.has(key) && objects.get(key)?.blocking) return false;
    }
  return true;
}

const directions = [...axes, [1, -1], [1, 1], [-1, 1], [-1, -1]];
export function travelTime(a: Cell, b: Cell) {
  return Math.hypot(a.col - b.col, a.row - b.row) * 500;
}
export function canTraverse(
  a: Cell,
  b: Cell,
  bounds: Bounds,
  blocked: ReadonlySet<string>,
  objects: Obstacles,
) {
  if (!walkable(b, bounds, blocked, objects)) return false;
  if (a.col === b.col || a.row === b.row) return true;
  // Na malha de meio passo, só diagonais cruzam o centro de um quadrante.
  // O tronco fica nesse ponto. As linhas entre quadrantes estão sempre livres.
  const x = (a.col + b.col) / 2,
    y = (a.row + b.row) / 2;
  const col = Math.round(x),
    row = Math.round(y);
  const slot = (x > col ? 1 : 0) + (y > row ? 2 : 0);
  if (objects.has(`${col},${row},${slot}`)) return false;
  return (
    walkable({ col: a.col, row: b.row }, bounds, blocked, objects) &&
    walkable({ col: b.col, row: a.row }, bounds, blocked, objects)
  );
}

// Fila de prioridade mínima da busca A*. A malha máxima tem 127 × 127 pontos.
class Frontier {
  entries: SearchNode[] = [];
  add(node: SearchNode) {
    const heap = this.entries;
    let i = heap.length;
    heap.push(node);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (heap[parent].priority <= node.priority) break;
      heap[i] = heap[parent];
      i = parent;
    }
    heap[i] = node;
  }
  take() {
    const heap = this.entries,
      first = heap[0],
      last = heap.pop();
    if (!last || !heap.length) return first;
    let i = 0;
    while (i * 2 + 1 < heap.length) {
      let child = i * 2 + 1;
      if (
        child + 1 < heap.length &&
        heap[child + 1].priority < heap[child].priority
      )
        child++;
      if (last.priority <= heap[child].priority) break;
      heap[i] = heap[child];
      i = child;
    }
    heap[i] = last;
    return first;
  }
}

function octile(a: Cell, b: Cell) {
  const x = Math.abs(a.col - b.col),
    y = Math.abs(a.row - b.row);
  return Math.max(x, y) + (Math.SQRT2 - 1) * Math.min(x, y);
}
export function walkingPath(
  start: Cell,
  target: Cell,
  bounds: Bounds,
  blocked: ReadonlySet<string>,
  objects: Obstacles,
  approach = false,
  interrupted?: { position: Cell; otherEnd?: Cell },
): Cell[] | null {
  if (!isInside(target, bounds)) return null;
  const targetKey = keyOf(target);
  const slot = target.slot;
  const tree = approach && slot !== undefined;
  const candidates =
    tree && slot >= 4
      ? [{ col: target.col, row: target.row }, ...adjacent(target, 0.5)]
      : tree
        ? [
            { col: target.col, row: target.row },
            { col: target.col + (slot & 1 ? 0.5 : -0.5), row: target.row },
            { col: target.col, row: target.row + (slot & 2 ? 0.5 : -0.5) },
          ]
        : approach
          ? adjacent(target, 1)
          : [target];
  // Lotes também podem ser atendidos a partir dos corredores entre os sulcos.
  if (approach && blocked.has(targetKey) && !objects.get(targetKey)?.blocking)
    candidates.push(...adjacent(target, 0.5));
  const goals = candidates.filter((p) => walkable(p, bounds, blocked, objects));
  // Na última quina livre, só restam os corredores entre os canteiros.
  if (
    approach &&
    !tree &&
    !goals.length &&
    !blocked.has(targetKey) &&
    !objects.has(targetKey)
  ) {
    for (const point of adjacent(target, 0.5))
      if (walkable(point, bounds, blocked, objects)) goals.push(point);
  }
  if (!goals.length) return null;
  const goalKeys = new Set(goals.map(keyOf));
  const frontier = new Frontier();
  const cost = new Map<string, number>();
  const previous = new Map<string, Cell>();
  // A posição entre dois pontos pode seguir ou voltar pelo trecho já validado.
  // A busca continua na malha de meio passo, sem arredondar o personagem.
  function seed(point: Cell) {
    const distance = interrupted
      ? Math.hypot(
          point.col - interrupted.position.col,
          point.row - interrupted.position.row,
        )
      : 0;
    cost.set(keyOf(point), distance);
    frontier.add({ point, cost: distance, priority: distance });
  }
  seed(start);
  const other = interrupted?.otherEnd;
  if (other && canTraverse(start, other, bounds, blocked, objects)) seed(other);
  while (frontier.entries.length) {
    const current = frontier.take(),
      a = current.point,
      key = keyOf(a);
    if (current.cost !== cost.get(key)) continue;
    if (goalKeys.has(key)) {
      const path: Cell[] = [];
      for (let p: Cell | undefined = a; p; ) {
        const parent = previous.get(keyOf(p));
        if (!parent) {
          if (interrupted) path.push(p);
          break;
        }
        path.push(p);
        p = parent;
      }
      return path.reverse();
    }
    for (const [dx, dy] of directions) {
      const b = { col: a.col + dx * 0.5, row: a.row + dy * 0.5 },
        nextKey = keyOf(b);
      if (
        (approach && !tree && nextKey === targetKey) ||
        !canTraverse(a, b, bounds, blocked, objects)
      )
        continue;
      const nextCost = current.cost + (dx && dy ? Math.SQRT1_2 : 0.5);
      if (nextCost >= (cost.get(nextKey) ?? Infinity) - 1e-10) continue;
      cost.set(nextKey, nextCost);
      previous.set(nextKey, a);
      const heuristic = Math.min(...goals.map((g) => octile(b, g)));
      frontier.add({
        point: b,
        cost: nextCost,
        priority: nextCost + heuristic,
      });
    }
  }
  return null;
}
