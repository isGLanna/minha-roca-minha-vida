import assert from "node:assert/strict";
import test from "node:test";
import type { WorldObject } from "../src/entities/model.ts";
import { itemSvg } from "../src/rendering/characters/work-items.ts";
import { interaction } from "../src/systems/interaction/interaction.ts";

test("A coleta indica o produto e mantém a ação de recolher, inclusive nas visitas", () => {
  const now = Date.parse("2026-05-01T08:00:00Z");
  for (const [kind, product, cursor] of [
    ["galinha", "ovo", "eggs"],
    ["vaca", "leite", "milk"],
    ["nelore", "leite", "milk"],
    ["holandesa", "leite", "milk"],
    ["carneiro", "la", "wool"],
    ["porco", "trufa", "truffle"],
    ["cavalo", "frete", "freight"],
    ["egua", "frete", "freight"],
    ["macieira", "maca", "fruit"],
  ] as const) {
    const object: WorldObject = {
      id: kind,
      kind,
      col: 0,
      row: 0,
      quantity: 1,
      blocking: true,
      production: {
        product,
        label: product,
        readyAt: new Date(now).toISOString(),
        cooldownSeconds: 1,
        coins: 1,
        xp: 1,
        quantity: 1,
      },
    };
    for (const visiting of [false, true]) {
      assert.deepEqual(
        interaction(undefined, object, "plow", visiting, now - 1),
        { cursor: "grow" },
      );
      assert.deepEqual(interaction(undefined, object, "plow", visiting, now), {
        cursor,
        right: "harvest",
      });
    }
    assert.notEqual(itemSvg(cursor), itemSvg("harvest"));
    assert.notEqual(itemSvg(cursor), itemSvg("till"));
  }
});
