import assert from "node:assert/strict";
import test from "node:test";
import { walkingPath } from "../../client/src/systems/navigation/navigation.ts";

test("busca diagonal no terreno máximo de 64 × 64", (context) => {
  const bounds = { minCol: 0, maxCol: 63, minRow: 0, maxRow: 63 };
  const start = { col: 0, row: 0 };
  const goal = { col: 63, row: 63 };
  const blocked = new Set<string>();
  const objects = new Map();
  const findPath = () => walkingPath(start, goal, bounds, blocked, objects);
  const path = findPath();
  assert.ok(path);
  assert.equal(path.length, 126);
  assert.deepEqual(path.at(-1), goal);

  // Registre o custo para comparar execuções sem impor um limite dependente da máquina.
  const runs = 30;
  const started = performance.now();
  for (let i = 0; i < runs; i++) findPath();
  const average = (performance.now() - started) / runs;
  context.diagnostic(`Média em ${runs} rotas: ${average.toFixed(2)} ms`);
});
