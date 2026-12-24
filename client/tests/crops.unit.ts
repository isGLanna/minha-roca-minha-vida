import assert from "node:assert/strict";
import test from "node:test";
import {
  fertilizerDoses,
  harvestCoins,
  type Plot,
} from "../src/entities/model.ts";
import { cornPlant } from "../src/rendering/environment/corn.ts";
import { drawCrop } from "../src/rendering/environment/crops.ts";
import { stage } from "../src/systems/farming/crops.ts";
import { interaction } from "../src/systems/interaction/interaction.ts";
import { queuedPlot } from "../src/systems/interaction/queue.ts";

function recording() {
  const scales: number[] = [];
  const moves: number[][] = [];
  const colors = new Set<string>();
  const images: unknown[] = [];
  const brush = {
    fillStyle: "",
    save() {},
    restore() {},
    scale(x: number) {
      scales.push(x);
    },
    rotate() {},
    translate(x: number, y: number) {
      moves.push([x, y]);
    },
    beginPath() {},
    ellipse() {},
    stroke() {},
    fill() {
      colors.add(this.fillStyle);
    },
    drawImage(image: unknown) {
      images.push(image);
    },
  };
  return {
    getContext: () => brush as unknown as CanvasRenderingContext2D,
    scales,
    moves,
    colors,
    images,
  };
}

test("a espaldeira acompanha as seis fases e reaproveita cada textura", (t) => {
  for (const [name, value] of Object.entries({
    Path2D: class {},
    document: { createElement: recording },
  })) {
    const old = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (old) Object.defineProperty(globalThis, name, old);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
  const canvas = recording();
  const ctx = canvas.getContext();
  const textures = new Set<unknown>();
  let stakes: number[][] | undefined;
  const ripe = new Set<string>();
  for (const crop of ["uva", "feijao", "kiwi", "maracuja"]) {
    const phases = new Set<string>();
    for (const phase of [
      "seed",
      "growing1",
      "growing2",
      "early",
      "ready",
      "rotten",
    ]) {
      drawCrop(ctx, crop, 50, 100, 100, phase);
      drawCrop(ctx, crop, 25, 50, 50, phase);
      assert.equal(canvas.images.length, 2);
      const sprite = canvas.images.pop() as ReturnType<typeof recording>;
      assert.equal(sprite, canvas.images.pop());
      textures.add(sprite);
      if (phase === "early") {
        assert.ok(sprite.scales.includes(0.96 * 0.7));
        assert.ok(sprite.scales.includes(0.86 * 0.7));
      }
      const posts = sprite.moves.slice(0, 2);
      assert.equal(posts.length, 2);
      assert.notDeepEqual(posts[0], posts[1]);
      stakes ??= posts;
      assert.deepEqual(posts, stakes);
      const palette = [...sprite.colors].sort().join();
      phases.add(palette);
      if (phase === "ready") ripe.add(palette);
    }
    assert.equal(phases.size, 5, crop);
  }
  assert.equal(textures.size, 24);
  assert.equal(ripe.size, 4);
  drawCrop(ctx, "uva", 50, 100, 100, "empty");
  drawCrop(ctx, "melancia", 50, 100, 100, "seed");
  assert.equal(canvas.images.length, 0);
  assert.ok(canvas.colors.size > 0);
});

test("A adubação é exclusiva do solo vazio e altera a quantidade colhida", () => {
  const plot: Plot = {
    id: 2,
    col: 1,
    row: 1,
    crop: null,
    plantedAt: null,
    readyAt: null,
    rotAt: null,
    needsTilling: false,
    fertilized: false,
  };
  const action = () =>
    interaction(plot, undefined, "fertilize", false, 1000).left;
  assert.equal(action(), "fertilize");
  plot.crop = "cenoura";
  plot.plantedAt = new Date(0).toISOString();
  plot.readyAt = new Date(9000).toISOString();
  assert.equal(action(), undefined);
  assert.equal(harvestCoins(97), 970);
  assert.equal(harvestCoins(97, true), 1261);
  assert.equal(fertilizerDoses({ adubo: 1, "adubo-dose": 3 }), 12);
});

test("adubar na fila após colher e arar permite o próximo plantio", () => {
  const cell = { col: 0, row: 0 };
  const actual: Plot = {
    ...cell,
    id: 0,
    crop: "mirtilo",
    plantedAt: new Date(0).toISOString(),
    readyAt: new Date(1200000).toISOString(),
    rotAt: null,
    needsTilling: false,
    fertilized: false,
  };
  const preview = queuedPlot(actual, {
    cell,
    key: "0,0",
    stamp: "",
    type: "plot",
    intent: "fertilize",
    tool: "fertilize",
  });
  assert.equal(preview?.fertilized, true);
  assert.equal(
    interaction(preview, undefined, "select", false, 1200000).left,
    "plant",
  );
  assert.equal(actual.crop, "mirtilo");
});

test("Os primeiros frutos aparecem aos 80% do ciclo", () => {
  const plot: Plot = {
    id: 2,
    col: 1,
    row: 1,
    crop: "cenoura",
    plantedAt: new Date(0).toISOString(),
    readyAt: new Date(10000).toISOString(),
    rotAt: new Date(15000).toISOString(),
    needsTilling: false,
    fertilized: false,
  };
  assert.equal(stage(plot, 7999), "growing2");
  assert.equal(stage(plot, 8000), "early");
  assert.equal(
    interaction(plot, undefined, "select", true, 8500).right,
    undefined,
  );
  assert.equal(
    interaction(plot, undefined, "walk", false, 7999).right,
    undefined,
  );
  assert.deepEqual(interaction(plot, undefined, "walk", false, 8000), {
    cursor: "harvest",
    right: "harvest",
    earlyHarvest: true,
  });
  assert.deepEqual(interaction(plot, undefined, "walk", false, 10000), {
    cursor: "harvest",
    right: "harvest",
  });
  assert.equal(stage(plot, 10000), "ready");
});

test("A espiga precoce é 30% menor sem encolher o caule", (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "Path2D");
  Object.defineProperty(globalThis, "Path2D", {
    configurable: true,
    value: class {},
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "Path2D", previous);
    else Reflect.deleteProperty(globalThis, "Path2D");
  });
  const early = recording(),
    ripe = recording();
  cornPlant(early.getContext(), "early");
  cornPlant(ripe.getContext(), "ready");
  assert.deepEqual(early.moves, ripe.moves);
  assert.deepEqual(early.scales.slice(0, -1), ripe.scales.slice(0, -1));
  assert.equal(early.scales.at(-1), 0.7);
  assert.equal(ripe.scales.at(-1), 1);
});
