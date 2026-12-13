import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  crops,
  loadRules,
  visitingFarm,
} from "../../client/src/systems/farming/crops.js";

test("o cliente reconhece as sementes do catálogo compartilhado e monta a visita", async () => {
  const items = JSON.parse(
    await readFile(
      new URL("../../shared/catalogs/items.json", import.meta.url),
      "utf8",
    ),
  );
  const seeds = items.filter((item) => item.category === "sementes");
  loadRules(
    seeds.map((item) => ({ ...item, cost: item.price })),
    {},
  );
  for (const seed of seeds) {
    const crop = crops[seed.id];
    assert.ok(crop, seed.id);
    assert.equal(crop.seconds, seed.growSeconds);
    assert.equal(crop.currency, seed.currency);
    assert.equal(crop.packSize, seed.packSize ?? 1);
  }
  for (const plot of visitingFarm().plots) {
    if (!plot.crop) continue;
    const duration = Date.parse(plot.readyAt) - Date.parse(plot.plantedAt);
    assert.equal(duration, crops[plot.crop].seconds * 1000);
  }
});
