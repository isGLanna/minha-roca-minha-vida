import type { Plot } from "../../entities/model.ts";
import { stage } from "../../systems/farming/crops.ts";
import type { TileCache } from "../scene/tile-cache.ts";
import { drawCrop } from "./crops.ts";
import { drawSoil } from "./soil.ts";

// Tamanhos no terreno. Os cartões e o cursor usam a arte em tamanho próprio.
const matureSizes = new Map([
  ["milho", 78],
  ["acerola", 32],
  ["amora", 33],
  ["framboesa", 33],
  ["mirtilo", 33],
  ["morango", 34],
  ["lichia", 35],
  ["kiwi", 36],
  ["uva", 37],
  ["carambola", 38],
  ["goiaba", 38],
  ["maracuja", 38],
  ["pitaya", 40],
  ["abacaxi", 43],
  ["melao", 44],
  ["melancia", 47],
  ["abobora", 47],
]);

export function paintPlot(
  c: CanvasRenderingContext2D,
  plot: Plot,
  now: number,
  active: boolean,
  tiles?: TileCache,
) {
  c.save();
  c.scale(0.88, 0.88);
  if (tiles)
    tiles.draw(
      c,
      `soil/${plot.id}/${Number(!!plot.needsTilling) * 2 + Number(!!plot.fertilized)}/${+active}`,
      (brush) => drawSoil(brush, plot, active),
    );
  else drawSoil(c, plot, active);
  c.restore();
  if (!plot.crop) return;
  const phase = stage(plot, now);
  const mature = matureSizes.get(plot.crop);
  const size = mature ? mature * 0.8 : 62;
  for (const [dx, dy] of [
    [0, -10],
    [-28, 0],
    [28, 1],
    [0, 13],
  ]) {
    drawCrop(
      c,
      plot.crop,
      dx,
      dy + 7,
      phase === "ready" ? size : Math.min(49, size * 0.85),
      phase,
    );
  }
}
