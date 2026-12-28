import assert from "node:assert/strict";
import test from "node:test";
import { selectionNote } from "../src/audio/sound.ts";
import type { Order, SceneActions } from "../src/engine/scene/types.ts";
import type { Cell, Plot } from "../src/entities/model.ts";
import { interaction } from "../src/systems/interaction/interaction.ts";
import {
  beginStroke,
  extendStroke,
  type StrokeKind,
  strokeAction,
} from "../src/systems/interaction/stroke.ts";

// O riacho prepara seus contornos ao carregar, antes de existir um navegador.
Object.defineProperty(globalThis, "Path2D", {
  configurable: true,
  value: class {
    rect() {}
    moveTo() {}
    ellipse() {}
    closePath() {}
  },
});
const { createOrderQueue } = await import(
  "../src/systems/interaction/orders.ts"
);

const now = Date.parse("2026-12-28T12:00:00Z");
const hour = 3600000;
function plot(id: number, values: Partial<Plot> = {}): Plot {
  return {
    id,
    col: id,
    row: 0,
    crop: null,
    plantedAt: null,
    readyAt: null,
    rotAt: null,
    needsTilling: false,
    fertilized: false,
    ...values,
  };
}
const crop = (planted: number, ready: number, rot: number) => ({
  crop: "milho",
  plantedAt: new Date(now + planted * hour).toISOString(),
  readyAt: new Date(now + ready * hour).toISOString(),
  rotAt: new Date(now + rot * hour).toISOString(),
});
const ripe = plot(1, crop(-10, -1, 11));

test("arrastar repete o trabalho que o mesmo botão faz no clique", () => {
  const kind = (
    target: Plot | undefined,
    tool: Parameters<typeof interaction>[2],
    side: "left" | "right",
    visiting = false,
  ) =>
    strokeAction(
      interaction(target, undefined, tool, visiting, now),
      side,
      target !== undefined,
    )?.kind;
  const spent = plot(2, { needsTilling: true });
  const rotten = plot(3, crop(-30, -20, -1));
  assert.equal(kind(ripe, "walk", "right"), "harvest");
  assert.equal(kind(ripe, "walk", "right", true), "harvest");
  assert.equal(kind(spent, "walk", "right"), "prepare");
  assert.equal(kind(spent, "plow", "left"), "prepare");
  assert.equal(kind(rotten, "plow", "left"), "prepare");
  assert.equal(kind(undefined, "plow", "left"), "dig");
  assert.equal(kind(plot(4), "select", "left"), "plant");
  assert.equal(kind(plot(4), "fertilize", "left"), "fertilize");

  // Com as mãos livres, o botão esquerdo continua movendo a câmera.
  for (const target of [undefined, ripe, spent, rotten, plot(4)])
    assert.equal(kind(target, "walk", "left"), undefined);
  // A sementeira abre para um canteiro por vez.
  assert.equal(kind(plot(4), "walk", "right"), undefined);
  // Peças e animais mantêm a colocação por clique.
  assert.equal(kind(undefined, "piece:buy:cerca", "left"), undefined);
});

test("a passada nunca inclui uma colheita precoce", () => {
  const early = interaction(
    plot(1, crop(-9, 1, 13)),
    undefined,
    "walk",
    false,
    now,
  );
  assert.equal(early.right, "harvest");
  assert.equal(strokeAction(early, "right", true), null);
});

test("um movimento rápido inclui os canteiros entre dois pontos, uma vez cada", () => {
  const target = (x: number, kind: StrokeKind = "plant") => {
    const col = Math.floor(x / 100);
    return {
      key: `${col},0`,
      cell: { col, row: 0 },
      intent: "plant" as const,
      kind,
      cursor: "seed" as const,
    };
  };
  const stroke = beginStroke(target(50), "left", 50, 0);
  // A coluna 2 pede outro trabalho e a 3 não oferece nenhum.
  const at = (x: number) =>
    x >= 300 && x < 400
      ? null
      : target(x, x >= 200 && x < 300 ? "prepare" : "plant");
  assert.equal(extendStroke(stroke, 550, 0, 10, at), 3);
  assert.deepEqual([...stroke.cells.keys()], ["0,0", "1,0", "4,0", "5,0"]);
  assert.equal(extendStroke(stroke, 50, 0, 10, at), 0);
});

function queueWith(seeds: number) {
  const plots = [plot(0), plot(1), plot(2), plot(3)];
  let refusals = 0;
  let paints = 0;
  const actions = {
    visiting: () => false,
    canMove: () => true,
    prepareSeed(orders: readonly Order[]) {
      if (orders.length < seeds) return { crop: "milho", giftOnly: false };
      refusals++;
    },
  } as unknown as SceneActions;
  const queue = createOrderQueue(() => true, actions, {
    read: () => ({
      bounds: { minCol: 0, maxCol: 5, minRow: 0, maxRow: 5 },
      byPlot: new Map(plots.map((p) => [`${p.col},${p.row}`, p])),
      byObject: new Map(),
      blocked: new Set<string>(),
      tool: "select",
      player: { col: 0, row: 1 },
      availableExpansion: null,
    }),
    currentTime: () => now,
    dropAvailable: () => false,
    travel() {},
    stopWalking() {},
    paint() {
      paints++;
    },
    announce() {},
    setCursor() {},
    setFacing() {},
  });
  const targets = [2, 0, 1, 3].map((col) => ({
    cell: { col, row: 0 } as Cell,
    intent: "plant" as const,
  }));
  return {
    queue,
    targets,
    refusals: () => refusals,
    paints: () => paints,
  };
}

test("a fila segue a ordem do gesto e desenha a cena uma vez", () => {
  const { queue, targets, paints } = queueWith(10);
  queue.requestBatch(targets);
  assert.deepEqual(
    queue.orders.map((o) => o.cell.col),
    [2, 0, 1, 3],
  );
  assert.equal(paints(), 1);
  queue.close();
});

test("quando o saldo acaba, a passada para no primeiro aviso", () => {
  const { queue, targets, refusals } = queueWith(2);
  queue.requestBatch(targets);
  assert.deepEqual(
    queue.orders.map((o) => o.cell.col),
    [2, 0],
  );
  assert.equal(refusals(), 1);
  queue.close();
});

test("a melodia da seleção sobe, volta e recomeça sem saltos", () => {
  const notes = Array.from({ length: 21 }, (_, i) => selectionNote(i));
  for (let i = 1; i <= 10; i++) assert.ok(notes[i] > notes[i - 1]);
  for (let i = 11; i <= 20; i++) assert.ok(notes[i] < notes[i - 1]);
  assert.equal(notes[20], notes[0]);
});
