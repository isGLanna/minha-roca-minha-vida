import assert from "node:assert/strict";
import test from "node:test";
import { TileCache } from "../src/rendering/scene/tile-cache.ts";

function setup(context: import("node:test").TestContext) {
  const cache = new TileCache();
  const copies: unknown[] = [];
  const destination: Partial<CanvasRenderingContext2D> = {
    drawImage(image: CanvasImageSource) {
      copies.push(image);
    },
  };
  const previous = Object.getOwnPropertyDescriptor(globalThis, "document");
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: {
      createElement(tag: string) {
        assert.equal(tag, "canvas");
        return { getContext: () => ({ setTransform() {} }) };
      },
    },
  });
  context.after(() => {
    if (previous) Object.defineProperty(globalThis, "document", previous);
    else Reflect.deleteProperty(globalThis, "document");
  });
  const paints = context.mock.fn((_brush: CanvasRenderingContext2D) => {});
  return {
    cache,
    copies,
    paints,
    draw: (key: string) =>
      cache.draw(destination as CanvasRenderingContext2D, key, paints),
  };
}

test("solo e caminho reutilizam texturas por estado e estação", (t) => {
  const { cache, copies, paints, draw } = setup(t);
  cache.begin("summer", 1);
  draw("soil/1/0/0");
  draw("path/101");
  cache.begin("summer", 1.5);
  draw("soil/1/0/0");
  draw("path/101");
  assert.equal(paints.mock.callCount(), 2);
  assert.equal(copies[0], copies[2]);
  assert.equal(copies[1], copies[3]);
  draw("soil/1/1/0");
  draw("soil/1/1/1");
  assert.equal(paints.mock.callCount(), 4);
  cache.begin("winter", 1);
  draw("path/101");
  assert.notEqual(copies[1], copies[6]);
  cache.clear();
  draw("path/101");
  assert.notEqual(copies[6], copies[7]);
});

test("ampliação e saturação preservam o desenho vetorial e o limite de memória", (t) => {
  const { cache, copies, paints, draw } = setup(t);
  cache.begin("summer", 3);
  draw("path/0");
  assert.equal(copies.length, 0);
  cache.begin("summer", 1);
  for (let i = 0; i < 60; i++) draw(`path/${i}`);
  assert.equal(copies.length, 48);
  assert.equal(paints.mock.callCount(), 61);
  cache.begin("summer", 1);
  draw("path/0");
  assert.equal(copies[0], copies[48]);
  cache.begin("summer", 1);
  draw("path/52");
  draw("path/52");
  assert.equal(copies.length, 51);
  assert.equal(copies[49], copies[50]);
});
