import type { Plot } from "../../entities/model.ts";
import { stage } from "../../systems/farming/crops.ts";
import type { TileCache } from "../scene/tile-cache.ts";
import { drawCrop } from "./crops.ts";
import { drawSoil } from "./soil.ts";
import { cropHeights } from "./tallCrops.ts";
import { usesTrellis } from "./trellis.ts";

// Tamanhos no terreno. Os cartões e o cursor usam a arte em tamanho próprio.
const matureSizes = new Map([
  ["cenoura", 61],
  ["couve", 57],
  ["quiabo", 64],
  ["batata-doce", 53],
  ["mandioca", 65],
  ["maxixe", 54],
  ["chuchu", 58],
  ["jilo", 58],
  ["pimenta-malagueta", 58],
  ["inhame", 55],
  ["taioba", 59],
  ["acerola", 32],
  ["amora", 33],
  ["framboesa", 33],
  ["mirtilo", 33],
  ["morango", 34],
  ["lichia", 35],
  ["carambola", 38],
  ["goiaba", 38],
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
  obscuresTarget = false,
) {
  c.save();
  c.scale(0.88, 0.88);
  const variant = Math.abs(plot.id) % 6;
  if (tiles)
    tiles.draw(
      c,
      `soil/${variant}/${plot.needsTilling ? 2 : Number(!!plot.fertilized)}/${+active}`,
      (brush) => drawSoil(brush, plot, active, variant),
    );
  else drawSoil(c, plot, active, variant);
  c.restore();
  if (!plot.crop) return;
  const phase = stage(plot, now);
  if (usesTrellis(plot.crop)) {
    // Uma espaldeira por canteiro, sem deslocar os postes quando a planta cresce.
    drawCrop(c, plot.crop, 0, 17, 78, phase);
    return;
  }
  const height = cropHeights.get(plot.crop);
  const mature = matureSizes.get(plot.crop);
  const size = mature ? mature * 0.8 : 62;
  const opacity = c.globalAlpha;
  if (height && obscuresTarget) c.globalAlpha *= 0.42;
  for (const [dx, dy] of [
    [0, -10],
    [-28, 0],
    [28, 1],
    [0, 13],
  ]) {
    const plantPhase = phase === "early" && dx === 0 ? "growing2" : phase;
    if (height && phase !== "seed" && phase !== "rotten") {
      const size = height * (dy < 0 ? 0.97 : dx === 0 ? 0.92 : 1);
      drawCrop(c, plot.crop, dx, dy + size * 0.08, size, plantPhase);
      continue;
    }
    drawCrop(
      c,
      plot.crop,
      dx,
      dy + 7,
      plantPhase === "ready" || plantPhase === "early"
        ? size
        : Math.min(49, size * 0.85),
      plantPhase,
    );
  }
  if (height && obscuresTarget) c.globalAlpha = opacity;
}
