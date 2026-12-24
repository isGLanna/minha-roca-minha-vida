import assert from "node:assert/strict";
import test from "node:test";
import {
  occupancy,
  shelterCapacity,
  storedCycles,
} from "../src/entities/buildings.ts";
import {
  fits,
  footprint,
  slotAt,
  stepSlot,
} from "../src/entities/footprint.ts";
import type { Cell } from "../src/entities/model.ts";
import {
  canTraverse,
  keyOf,
  travelTime,
  walkable,
  walkingPath,
} from "../src/systems/navigation/navigation.ts";

const bounds = { minCol: -2, maxCol: 5, minRow: -2, maxRow: 5 };
const start = { col: 0, row: -1 };

test("alojamentos reservam nove vagas por quadrado e acumulam até três ciclos", () => {
  const animal = {
    ...start,
    id: "a",
    kind: "galinha",
    blocking: true,
    quantity: 1,
    production: {
      readyAt: new Date(0).toISOString(),
      cooldownSeconds: 86400,
      label: "Ovo",
      product: "ovo",
      quantity: 1,
      coins: 18,
      xp: 1,
    },
  };
  const home = {
    ...start,
    id: "b",
    kind: "curral",
    blocking: true,
    quantity: 1,
    wide: true,
    residents: [animal],
  };
  assert.equal(shelterCapacity(home), 36);
  assert.equal(shelterCapacity({ ...home, kind: "estabulo" }), 18);
  assert.equal(shelterCapacity({ ...home, kind: "celeiro", wide: false }), 9);
  assert.equal(shelterCapacity(animal), 0);
  assert.equal(occupancy(home), 1);
  assert.equal(storedCycles(animal, -1), 0);
  assert.equal(storedCycles(animal, 0), 1);
  assert.equal(storedCycles(animal, 86400000), 2);
  assert.equal(storedCycles(animal, 864000000), 3);
});

test("a posição no centro de cada área volta ao mesmo espaço de plantio ou criação", () => {
  for (const [kind, slots] of [
    ["macieira", [0, 1, 2, 3]],
    ["porco", [0, 1, 2, 3]],
    ["carneiro", [0, 1, 2, 3]],
    ["galinha", [4, 5, 6, 7, 8, 9, 10, 11, 12]],
    ["pintinho", [4, 5, 6, 7, 8, 9, 10, 11, 12]],
    ["cavalo", [4, 5, 7, 8, 10, 11]],
    ["holandesa", [4, 5, 7, 8, 10, 11]],
  ] as const) {
    for (const slot of slots) {
      const { x, y, width, height } = footprint(slot, kind);
      assert.equal(
        slotAt(kind, (x + width / 2) / 6, (y + height / 2) / 6),
        slot,
      );
    }
  }
});

test("posições antigas, nonos e retângulos respeitam colisões em ambos os eixos", () => {
  const objects = new Map();
  const allowed = (kind: string, slot: number, except?: string) =>
    fits(kind, { ...start, slot }, new Map(), objects, except);
  const put = (kind: string, slot: number) => {
    const object = { ...start, kind, slot, id: kind };
    objects.set("0,-1", object);
    objects.set(`0,-1,${slot}`, object);
  };
  put("vaca", 0);
  for (const slot of [4, 5, 7, 8])
    assert.equal(allowed("galinha", slot), false);
  for (const slot of [6, 9, 10, 11, 12])
    assert.equal(allowed("galinha-branca", slot), true);
  put("egua", 10);
  assert.equal(allowed("bezerro", 11), false);
  assert.equal(allowed("bezerro", 12), true);
  assert.equal(allowed("egua", 11, "egua"), true);
  assert.equal(allowed("egua", 12, "egua"), false);
  assert.equal(allowed("macieira", 3), false);
  assert.equal(allowed("macieira", 1), true);
});

test("o teclado navega entre colunas reservando duas casas para bovinos", () => {
  assert.deepEqual(stepSlot({ ...start, slot: 5 }, "nelore", 1, 0), {
    col: 1,
    row: -1,
    slot: 4,
  });
  assert.deepEqual(stepSlot({ ...start, slot: 4 }, "potro", 0, -1), {
    col: 0,
    row: -2,
    slot: 10,
  });
});
const bed = new Set(
  Array.from({ length: 12 }, (_, i) => `${i % 4},${Math.floor(i / 4)}`),
);
const distance = (a: Cell, b: Cell) =>
  Math.abs(a.col - b.col) + Math.abs(a.row - b.row);

test("aproxima pelo centro vizinho mais próximo sem entrar no alvo", () => {
  const goal = { col: 2, row: 0 };
  const path = walkingPath(start, goal, bounds, bed, new Map(), true);
  assert.deepEqual(path, [
    { col: 0.5, row: -1 },
    { col: 1, row: -1 },
    { col: 1.5, row: -1 },
    { col: 2, row: -1 },
  ]);
  assert.deepEqual(
    walkingPath(path[3], goal, bounds, bed, new Map(), true),
    [],
  );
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

test("a pá alcança a última célula livre em cada quina pelos corredores", () => {
  for (const col of [bounds.minCol, bounds.maxCol]) {
    for (const row of [bounds.minRow, bounds.maxRow]) {
      const goal = { col, row };
      const plots = new Set<string>();
      for (let x = bounds.minCol; x <= bounds.maxCol; x++)
        for (let y = bounds.minRow; y <= bounds.maxRow; y++)
          if (x !== col || y !== row) plots.add(keyOf({ col: x, row: y }));
      for (const origin of [goal, { col: 0.5, row: 0.5 }]) {
        const path = walkingPath(
          origin,
          goal,
          bounds,
          plots,
          new Map(),
          "till",
        );
        assert.ok(path, keyOf(goal));
        const end = path.at(-1) ?? origin;
        assert.equal(
          Math.max(Math.abs(end.col - col), Math.abs(end.row - row)),
          0.5,
        );
        assert.ok(path.every((p) => !plots.has(keyOf(p))));
      }
    }
  }
});

test("a pá alcança a quina entre um canteiro e uma parede sem pisar no plantio", () => {
  const goal = { col: 5, row: 5 };
  const blocked = new Set(["4,5", "5,4"]);
  const objects = new Map([["5,4", { blocking: true }]]);
  const path = walkingPath(start, goal, bounds, blocked, objects, "till");
  assert.ok(path);
  assert.deepEqual(path.at(-1), { col: 4, row: 4.5 });
  assert.ok(path.every((p) => !blocked.has(keyOf(p))));
});

test("a pá usa o corredor mesmo com um vizinho livre inacessível atrás do alvo", () => {
  const goal = { col: 1, row: 2 };
  const objects = new Map<string, { blocking: boolean }>();
  for (let row = bounds.minRow; row <= bounds.maxRow; row++)
    if (row !== goal.row) objects.set(`1,${row}`, { blocking: true });
  const blocked = new Set([...objects.keys(), "0,2"]);
  const path = walkingPath(start, goal, bounds, blocked, objects, "till");
  assert.ok(path);
  assert.deepEqual(path.at(-1), { col: 0, row: 1.5 });
  assert.ok(path.every((p) => p.col < goal.col && !blocked.has(keyOf(p))));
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

test("no meio do passo, continua ou inverte sem saltar para o centro", () => {
  const otherEnd = { col: -0.5, row: -1 };
  const interrupted = { position: { col: -0.32, row: -1 }, otherEnd };
  const path = (col: number) =>
    walkingPath(
      start,
      { col, row: -1 },
      bounds,
      new Set(),
      new Map(),
      false,
      interrupted,
    );
  assert.deepEqual(path(-1), [otherEnd, { col: -1, row: -1 }]);
  assert.deepEqual(path(0), [start]);
  assert.deepEqual(path(1)?.[0], start);
});

test("o giro mantém ponteiro, teclado e colisões alinhados", () => {
  for (const kind of ["vaca", "boi", "nelore", "holandesa", "egua", "cavalo"])
    for (const rotation of [0, 1, 2, 3]) {
      const vertical = rotation % 2 === 1;
      for (let slot = 4; slot <= 12; slot++) {
        const valid = vertical ? slot <= 9 : (slot - 4) % 3 !== 2;
        assert.equal(
          fits(
            kind,
            { ...start, slot },
            new Map(),
            new Map(),
            undefined,
            rotation,
          ),
          valid,
        );
        if (!valid) continue;
        const a = footprint(slot, kind, rotation);
        assert.deepEqual([a.width, a.height], vertical ? [2, 4] : [4, 2]);
        assert.equal(
          slotAt(
            kind,
            (a.x + a.width / 2) / 6,
            (a.y + a.height / 2) / 6,
            rotation,
          ),
          slot,
        );
        const obj = {
          ...start,
          kind,
          slot,
          id: "a",
          quantity: 1,
          blocking: false,
          rotation,
        };
        const objects = new Map([
          ["0,-1", obj],
          ["0,-1," + slot, obj],
        ]);
        for (let i = 4; i <= 12; i++)
          assert.equal(
            fits("galinha", { ...start, slot: i }, new Map(), objects),
            i !== slot && i !== slot + (vertical ? 3 : 1),
          );
      }
    }
  assert.deepEqual(stepSlot({ ...start, slot: 9 }, "cavalo", 0, 1, 1), {
    col: 0,
    row: 0,
    slot: 6,
  });
  assert.deepEqual(stepSlot({ ...start, slot: 6 }, "cavalo", 1, 0, 1), {
    col: 1,
    row: -1,
    slot: 4,
  });
});
