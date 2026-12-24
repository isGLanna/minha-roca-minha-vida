import assert from "node:assert/strict";
import test from "node:test";
import { greetings } from "../src/engine/scene/greetings.ts";

test("o primeiro gesto pode ser qualquer um dos disponíveis para o personagem", () => {
  function first(sex: string, count: number) {
    return Array.from({ length: count }, (_, i) => {
      const rolls = [0, (i + 0.5) / count];
      const timer = greetings(0, () => rolls.shift() ?? 0);
      timer.advance(60000, false, sex);
      const kind = timer.pose(60000)?.kind;
      timer.advance(61500, false, sex);
      assert.equal(timer.pose(61500)?.kind, kind);
      return kind;
    });
  }
  assert.deepEqual(first("feminino", 6), [
    "wave",
    "heart",
    "flower",
    "shy",
    "twirl",
    "hop",
  ]);
  assert.deepEqual(first("masculino", 4), ["wave", "heart", "salute", "flex"]);
});

test("o sorteio evita repetição e aguarda de um a dois minutos por gesto", () => {
  const rolls = [0, 0, 1, 0];
  const hello = greetings(0, () => rolls.shift() ?? 0);
  assert.equal(hello.advance(59999, false), 1);
  assert.equal(hello.pose(59999), null);
  hello.advance(60000, false);
  assert.deepEqual(hello.pose(61500), { kind: "wave", progress: 0.5 });
  assert.equal(hello.advance(63000, false), 120000);
  assert.equal(hello.pose(182999), null);
  hello.advance(183000, false);
  assert.equal(hello.pose(183100)?.kind, "heart");
});

test("ações adiam o gesto e voltar ao jogo interrompe a saudação", () => {
  const hello = greetings(0, () => 0.5);
  hello.reset(80000);
  assert.equal(hello.advance(90000, false), 80000);
  assert.equal(hello.advance(170000, true), 90000);
  assert.equal(hello.pose(170000), null);
  hello.advance(260000, false);
  assert.equal(hello.reset(260500), true);
  assert.equal(hello.pose(260500), null);
  assert.equal(hello.advance(260501, false), 89999);
});
