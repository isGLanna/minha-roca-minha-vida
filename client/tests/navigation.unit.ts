import assert from "node:assert/strict";
import test from "node:test";
import {
  type Cell,
  canTraverse,
  keyOf,
  travelTime,
  walkable,
  walkingPath,
} from "../src/systems/navigation/navigation.ts";

const bounds = { minCol: -2, maxCol: 5, minRow: -2, maxRow: 5 };
const start = { col: 0, row: -1 };
const bed = new Set(
  Array.from({ length: 12 }, (_, i) => `${i % 4},${Math.floor(i / 4)}`),
);
const distance = (a: Cell, b: Cell) =>
  Math.abs(a.col - b.col) + Math.abs(a.row - b.row);

test("aproxima pelo centro vizinho mais próximo sem entrar no alvo", () => {
  const goal = { col: 2, row: 0 };
  const path = walkingPath(start, goal, bounds, bed, new Map(), true);
  assert.ok(path);
  assert.deepEqual(path, [
    { col: 0.5, row: -1 },
    { col: 1, row: -1 },
    { col: 1.5, row: -1 },
    { col: 2, row: -1 },
  ]);
  const last = path.at(-1);
  assert.ok(last);
  assert.deepEqual(walkingPath(last, goal, bounds, bed, new Map(), true), []);
  assert.equal(walkingPath(start, goal, bounds, bed, new Map()), null);
});

test("todos os doze plantios iniciais têm um ponto de trabalho alcançável", () => {
  for (const key of bed) {
    const [col, row] = key.split(",").map(Number),
      goal = { col, row };
    const path = walkingPath(start, goal, bounds, bed, new Map(), true);
    assert.ok(Array.isArray(path), key);
    for (const step of path) assert.ok(!bed.has(keyOf(step)), key);
    assert.ok([0.5, 1].includes(distance(path.at(-1) ?? start, goal)), key);
  }
});

test("as paredes de um curral bloqueiam a passagem pelas bordas", () => {
  const goal = { col: 1, row: 2 };
  const objects = new Map(
    ["1,2", "0,2", "2,2", "1,1", "1,3"].map((key) => [key, { blocking: true }]),
  );
  const blocked = new Set(objects.keys());
  assert.equal(walkingPath(start, goal, bounds, blocked, objects, true), null);
  assert.equal(walkable({ col: 1.5, row: 2 }, bounds, blocked, objects), false);
  assert.equal(
    walkingPath(start, { col: -5, row: 0 }, bounds, blocked, objects),
    null,
  );
});

test("a pá afasta o personagem da célula que ele ocupa antes de arar", () => {
  const path = walkingPath(start, start, bounds, bed, new Map(), true);
  assert.ok(path);
  const last = path.at(-1);
  assert.ok(last);
  assert.equal(distance(last, start), 1);
  assert.ok(path.every((p) => !bed.has(keyOf(p))));
});
test("rota mínima em campo aberto combina diagonais e retas com velocidade constante", () => {
  const from = { col: -2, row: 0 },
    to = { col: 2, row: 3 };
  const path = walkingPath(from, to, bounds, new Set(), new Map());
  assert.ok(path);
  let pos = from,
    time = 0;
  for (const next of path) {
    time += travelTime(pos, next);
    pos = next;
  }
  assert.deepEqual(pos, to);
  assert.ok(Math.abs(time - (1 + 3 * Math.SQRT2) * 500) < 1e-8);
  assert.equal(travelTime(from, { col: 0, row: 0 }), 1000);
});
test("uma diagonal não pode cortar o canto do canteiro ou do estábulo", () => {
  const from = { col: 0.5, row: 0 },
    to = { col: 1, row: 0.5 };
  assert.equal(
    canTraverse(from, to, bounds, new Set(["1,0"]), new Map()),
    false,
  );
  const objects = new Map([["1,0", { blocking: true }]]);
  const blocked = new Set(objects.keys()),
    origin = { col: 0, row: -1 },
    dest = { col: 2, row: 1 };
  const path = walkingPath(origin, dest, bounds, blocked, objects);
  assert.ok(path);
  assert.deepEqual(path.at(-1), dest);
  let pos = origin;
  for (const step of path) {
    assert.ok(canTraverse(pos, step, bounds, blocked, objects));
    pos = step;
  }
});

test("a fileira de árvores deixa passagem mesmo com todos os quadrantes ocupados", () => {
  const trees = new Map();
  for (let col = -1; col <= 1; col++) {
    for (let slot = 0; slot < 4; slot++) {
      const tree = { col, row: 0, slot, kind: "macieira", blocking: true };
      trees.set(`${col},0`, tree);
      trees.set(`${col},0,${slot}`, tree);
    }
  }
  const narrow = { minCol: -2, maxCol: 2, minRow: 0, maxRow: 0 };
  const from = { col: -2, row: 0 },
    goal = { col: 2, row: 0 };
  const route = walkingPath(from, goal, narrow, new Set(), trees);
  assert.ok(route);
  assert.equal(route.length, 8);
  assert.deepEqual(route.at(-1), goal);
  const corner = { col: -0.5, row: -0.5 },
    middle = { col: 0, row: 0 };
  assert.equal(canTraverse(corner, middle, bounds, new Set(), trees), false);
  trees.delete("0,0,0");
  assert.equal(canTraverse(corner, middle, bounds, new Set(), trees), true);
  for (let slot = 0; slot < 4; slot++) {
    assert.deepEqual(
      walkingPath(middle, { ...middle, slot }, bounds, new Set(), trees, true),
      [],
    );
  }
});
