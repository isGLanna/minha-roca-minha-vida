import assert from "node:assert/strict";
import test from "node:test";
import { animalMotion } from "../src/engine/scene/animal-motion.ts";
import { animalArt, henPose } from "../src/rendering/characters/animals.ts";

test("cada animal sorteia intervalos de 20 a 40 segundos e descansa entre gestos", () => {
  const rolls = [0, 0.99999, 0.5, 0.2];
  const herd = animalMotion(() => rolls.shift() ?? 0);
  herd.sync(["a", "b"], 0);
  assert.equal(herd.advance(0), 20000);
  herd.sync(["a", "b"], 19000);
  assert.equal(herd.advance(19000), 1000);
  herd.advance(20000);
  assert.equal(herd.elapsed("a", 21400), 1400);
  assert.equal(herd.elapsed("b", 21400), 0);
  assert.equal(herd.elapsed("a", 22800), 0);
  herd.advance(40000);
  assert.equal(herd.elapsed("b", 41000), 1000);
  herd.sync(["a"], 42000);
  assert.equal(herd.advance(42000), 8000);
  herd.sync([], 43000);
  assert.equal(herd.advance(43000), Infinity);
});

test("ao voltar para a aba, os animais não reiniciam juntos", () => {
  const rolls = [0, 0, 0.25, 0.75];
  const herd = animalMotion(() => rolls.shift() ?? 0);
  herd.sync(["a", "b"], 0);
  herd.reset(60000);
  assert.equal(herd.advance(60000), 25000);
  herd.advance(85000);
  assert.equal(herd.elapsed("a", 86000), 1000);
  assert.equal(herd.elapsed("b", 86000), 0);
});

test("a pelagem é compartilhada e a pose muda sem repintar texturas", (t) => {
  const layers = new Set<{ width: number; height: number }>();
  const copies: HTMLCanvasElement[] = [];
  const turns: number[] = [];
  let depth = 0;
  let gradients = 0;
  const brush = {
    setTransform() {},
    save() {
      depth++;
    },
    restore() {
      assert.ok(depth-- > 0);
    },
    scale() {},
    translate() {},
    rotate(angle: number) {
      turns.push(angle);
    },
    beginPath() {},
    ellipse() {},
    stroke() {},
    fill() {},
    createRadialGradient() {
      gradients++;
      return { addColorStop() {} };
    },
    drawImage(image: HTMLCanvasElement) {
      copies.push(image);
    },
  } as unknown as CanvasRenderingContext2D;
  const document = {
    createElement() {
      const canvas = { width: 0, height: 0, getContext: () => brush };
      layers.add(canvas);
      return canvas;
    },
  };
  for (const [name, value] of Object.entries({ Path2D: class {}, document })) {
    const old = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (old) Object.defineProperty(globalThis, name, old);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
  for (const name of [
    "vaca",
    "holandesa",
    "nelore",
    "boi",
    "bezerro",
    "cavalo",
    "egua",
    "potro",
    "porco",
    "leitao",
  ] as const) {
    const draw = animalArt[name];
    const count = layers.size;
    draw(brush);
    assert.equal(layers.size, count);
    assert.equal(copies.length, 0);
    turns.length = 0;
    draw(brush, 110);
    const first = copies.splice(0);
    const angles = turns.splice(0);
    const painted = gradients;
    draw(brush, 1700);
    assert.equal(depth, 0);
    assert.notDeepEqual(turns, angles);
    assert.equal(gradients, painted);
    assert.equal(layers.size, count + 3);
    assert.equal(first.length, 3);
    for (const image of first) assert.equal(copies.shift(), image);
  }
  let bytes = 0;
  for (const image of layers) bytes += image.width * image.height * 4;
  assert.ok(bytes <= 3 * 1024 * 1024);
});

test("as galinhas sorteiam novos gestos entre 15 e 30 s sem perder a contagem no servidor", () => {
  const rolls = [0, 0.99999, 0.5, 0.5, 0.25];
  const herd = animalMotion(() => rolls.shift() ?? 0);
  const hens = new Set(["caipira", "branca"]);
  const ids = [...hens, "vaca"];
  herd.sync(ids, 0, hens);
  assert.equal(herd.advance(0), 15000);
  herd.sync(ids, 14000, hens);
  assert.equal(herd.advance(14000), 1000);
  assert.equal(herd.advance(15000), 60);
  assert.equal(herd.elapsed("caipira", 15500), 500);
  assert.equal(herd.elapsed("branca", 15500), 0);
  assert.equal(herd.elapsed("caipira", 17800), 0);
  herd.advance(30000);
  assert.equal(herd.elapsed("branca", 30500), 500);
  herd.sync(["caipira"], 31000, hens);
  assert.equal(herd.advance(31000), 6500);
  herd.reset(40000);
  assert.equal(herd.advance(40000), 15000);
});
test("a galinha levanta uma pata, raspa duas vezes, bica o chão e volta ao repouso", () => {
  assert.ok(henPose(245).lift > 0.9);
  for (const t of [500, 1020]) {
    assert.ok(henPose(t).reach > 15);
    assert.ok(henPose(t).dust > 0);
  }
  for (const t of [1580, 2150]) assert.equal(henPose(t).dip, 1);
  assert.deepEqual(henPose(0), henPose(2800));
});
