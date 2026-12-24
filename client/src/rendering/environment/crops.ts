import type { Painter } from "../canvas.ts";
import { context2D } from "../canvas.ts";
import {
  drawYoungGarden,
  gardenPlants,
  gardenProducts,
} from "./brazilianGarden.ts";
import { drawYoungRoots, rootPlants, rootProducts } from "./brazilianRoots.ts";
import { fruitPlants } from "./fruitPlants.ts";
import { fruitArt } from "./fruits.ts";
import { line, oval, shape } from "./shapes.ts";
import { cropHeights, tallPlant, wheatBundle } from "./tallCrops.ts";
import { drawTrellis, earlyFruitScale, usesTrellis } from "./trellis.ts";
import { vegetables } from "./vegetables.ts";

// Ilustrações em coordenadas locais, usadas na sementeira e nos canteiros.
function pumpkin(ctx: CanvasRenderingContext2D) {
  shape(
    ctx,
    "M17 63Q3 49 9 37Q23 34 32 45L35 34Q52 31 54 50L30 63Z",
    "#628746",
  );
  shape(ctx, "M43 62Q39 41 59 28L66 36L80 31Q85 46 69 58Z", "#588043");
  ctx.strokeStyle = "#5c6331";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(42, 66);
  ctx.bezierCurveTo(22, 53, 18, 78, 8, 65);
  ctx.stroke();
  oval(ctx, 54, 70, 29, 16, 0, "#98582c");
  for (const [x, rx, c] of [
    [39, 12, "#b65e29"],
    [64, 16, "#c76e2d"],
    [46, 13, "#e28b37"],
    [56, 11, "#ed9b43"],
  ] as const)
    oval(ctx, x, 67, rx, 16, 0, c);
  shape(ctx, "M48 52Q48 43 54 39L59 42Q53 47 54 53Z", "#635932");
  oval(ctx, 34, 65, 2, 6, 0.25, "#ecac56");
}
function giantPumpkin(ctx: CanvasRenderingContext2D) {
  shape(
    ctx,
    "M45 35Q19 39 9 18L22 19 25 7Q40 11 45 35M52 34Q65 8 91 18L85 24 95 30 64 45Z",
    "#38722b",
  );
  shape(ctx, "M18 20Q35 18 44 31M58 33Q70 18 88 20Z", "#95c334");
  line(ctx, "M52 39Q40 9 59 12C67 12 60 22 57 17", "#554722", 6);
  line(ctx, "M51 35Q42 16 54 12", "#b1a347", 2);
  oval(ctx, 50, 59, 46, 32, 0, "#a13b14");
  for (const [x, y, rx, ry, angle, shade] of [
    [24, 55, 18, 27, 0.19, "#ef6315"],
    [76, 55, 18, 27, -0.19, "#d94b10"],
    [35, 56, 18, 31, 0.12, "#ff8e12"],
    [65, 56, 18, 31, -0.12, "#f37213"],
    [50, 59, 17, 33, 0, "#ffab16"],
  ] as const) {
    oval(ctx, x, y, rx, ry, angle, "#b54011");
    oval(ctx, x - 1, y - 2, rx - 1.5, ry - 2, angle, shade);
  }
  shape(
    ctx,
    "M43 84Q26 42 50 27Q35 47 43 84M28 78Q13 45 36 27Q20 48 28 78Z",
    "#ffce4c",
  );
  oval(ctx, 45, 42, 4.8, 9, 0.3, "#ffe97c");
  oval(ctx, 24, 40, 3, 6, 0.55, "#ffd372");
  line(ctx, "M54 28Q75 11 83 24C93 37 69 32 78 24", "#5f812c", 3);
}

function watermelon(ctx: CanvasRenderingContext2D) {
  shape(
    ctx,
    "M9 71Q29 50 47 67Q27 56 30 38Q44 42 51 59Q48 45 62 35Q70 45 59 62Z",
    "#668a50",
  );
  oval(ctx, 55, 66, 33, 20, -0.16, "#578551");
  oval(ctx, 52, 62, 28, 16, -0.17, "#76a45a");
  for (const d of [
    "M32 55Q39 68 38 79",
    "M45 49Q54 65 51 82",
    "M60 48Q69 64 65 80",
    "M73 51Q78 62 77 72",
  ])
    shape(ctx, `${d}q5-12-2-20Z`, "#4e8150");
  oval(ctx, 40, 56, 6, 2, -0.45, "#a4c475");
}
function peanut(ctx: CanvasRenderingContext2D) {
  shape(
    ctx,
    "M48 76Q50 52 35 40Q51 48 53 67Q50 43 66 24Q55 51 55 74Z",
    "#647b42",
  );
  for (const [x, y, a] of [
    [36, 40, 0.7],
    [29, 34, -0.5],
    [52, 45, -0.8],
    [63, 32, 0.75],
    [70, 24, -0.65],
  ]) {
    oval(ctx, x, y, 7, 12, a, "#69904d");
    oval(ctx, x - 1.5, y - 2, 4, 8, a, "#8baa5e");
  }
  for (const [x, y, a] of [
    [37, 73, -0.5],
    [61, 69, 0.48],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    shape(
      ctx,
      "M-7-15Q-17-8-10 0Q-16 10-7 16Q2 21 7 15Q12 10 8 3Q16-7 10-13Q4-20-7-15Z",
      "#bc9253",
    );
    shape(
      ctx,
      "M-6-13Q-13-7-7-1Q-12 8-7 13Q0 18 4 12Q7 8 4 1Q11-7 8-11Q3-16-6-13Z",
      "#deba75",
    );
    shape(
      ctx,
      "M-8-7l15 11-1 2-15-10Zm1 13 9 6-2 1-9-5Zm2-16 10 8-1 2-10-8Z",
      "#c49d5d",
    );
    ctx.restore();
  }
}
function carrotLeaves(ctx: CanvasRenderingContext2D) {
  for (const [angle, scale, color] of [
    [-0.83, 0.77, "#467630"],
    [0.76, 0.82, "#52812c"],
    [0.27, 1, "#709e32"],
    [-0.26, 0.92, "#89b340"],
  ] as const) {
    ctx.save();
    ctx.translate(50, 68);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    shape(
      ctx,
      "M-2 1L-3-20Q-13-25-12-34L-4-30Q-13-41-10-47L-4-42Q-6-57 0-63Q6-56 4-44L11-50Q14-39 4-32L13-37Q14-28 2-21L2 1Z",
      color,
    );
    line(ctx, "M0 0L0-49M0-25L-7-31M0-33L7-41", "#c7da69", 1.8);
    ctx.restore();
  }
}
function carrot(ctx: CanvasRenderingContext2D) {
  // Só os ombros da raiz aparecem acima da terra.
  carrotLeaves(ctx);
  oval(ctx, 50, 84, 20, 5, 0, "#754227");
  shape(ctx, "M40 84Q36 63 48 64Q64 61 60 84Z", "#dc5419");
  shape(ctx, "M40 83Q37 64 48 65Q56 64 54 83Z", "#ff922a");
  line(ctx, "M42 75Q42 69 47 69", "#ffdc72", 3);
  line(ctx, "M59 73L53 74M40 79L47 80", "#c44916", 2);
  shape(ctx, "M30 85L38 81L47 84L54 81L62 83L70 85Q50 94 30 85Z", "#93502b");
  oval(ctx, 40, 84, 5, 2.7, 0.2, "#bf7840");
  oval(ctx, 57, 83, 4, 2, -0.3, "#ce8646");
}
function spinach(ctx: CanvasRenderingContext2D) {
  for (const [x, y, a, s] of [
    [47, 79, -0.87, 0.83],
    [53, 81, 0.85, 0.88],
    [48, 78, -0.38, 0.93],
    [52, 80, 0.38, 0.98],
    [50, 80, 0, 0.88],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.scale(s, s);
    shape(
      ctx,
      "M-1 0Q-1-13-9-24Q-22-38-15-51Q-10-60-4-65Q6-63 14-48Q21-34 10-23Q4-17 3 0Z",
      "#54834c",
    );
    shape(
      ctx,
      "M-1-17Q-12-32-13-45Q-11-55-5-61Q3-53 3-44Q7-29-1-17Z",
      "#78a45d",
    );
    shape(ctx, "M0-5Q-1-26-5-54Q0-45 2-28L10-40L3-23Z", "#a1bc6c");
    ctx.restore();
  }
}
function strawberry(ctx: CanvasRenderingContext2D) {
  shape(
    ctx,
    "M44 79Q37 60 45 39Q47 26 35 19Q51 20 50 41Q61 26 71 31Q57 32 54 48L50 81Z",
    "#69814b",
  );
  for (const [x, y, a] of [
    [32, 33, -0.58],
    [42, 26, -0.2],
    [61, 37, 0.68],
    [25, 48, -0.86],
  ])
    oval(ctx, x, y, 8, 14, a, "#69914e");
  for (const [x, y, s] of [
    [55, 59, 0.76],
    [37, 65, 0.68],
    [67, 71, 0.56],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    shape(
      ctx,
      "M-18-9Q-13-22 0-16Q13-22 18-9Q22 3 2 22Q-2 25-8 18Q-22 2-18-9Z",
      "#bd5145",
    );
    shape(ctx, "M-15-9Q-10-17 0-13Q9-18 13-9Q15 0 4 12Q-12 9-15-9Z", "#d96c51");
    shape(ctx, "M-14-15l10 1 4-7 3 6 11-2-6 6 1 6-9-6-8 5 1-6Z", "#65834a");
    for (const [sx, sy] of [
      [-9, -3],
      [4, -4],
      [-4, 4],
      [8, 3],
      [1, 11],
    ])
      oval(ctx, sx, sy, 1.4, 2, 0, "#efd49a");
    ctx.restore();
  }
}
function blueberries(ctx: CanvasRenderingContext2D) {
  shape(ctx, "M50 51Q43 38 50 8L56 10Q48 25 55 51Z", "#6a4225");
  shape(
    ctx,
    "M50 38Q16 39 12 13Q46 6 50 38M52 38Q56 9 88 13Q85 35 52 38",
    "#376f42",
  );
  shape(ctx, "M48 34L16 15Q42 12 48 34M53 36L84 15Q66 12 53 36", "#8cc641");
  for (const [x, y] of [
    [26, 49],
    [53, 42],
    [76, 56],
    [44, 69],
    [63, 72],
  ]) {
    const r = 16;
    oval(ctx, x, y, r, r, 0, "#1c2c5d");
    oval(ctx, x - 1, y - 2, r * 0.88, r * 0.8, 0, "#4e70c5");
    ctx.save();
    ctx.translate(x + 3, y + 3);
    shape(ctx, "M-6-4L-1-3 2-7 3-2 7 1 2 2 0 6-2 2-7 1-3-1Z", "#203669");
    ctx.restore();
    oval(ctx, x - r * 0.36, y - r * 0.5, r * 0.32, r * 0.18, -0.5, "#fff8");
  }
}
function dragonFruit(ctx: CanvasRenderingContext2D) {
  shape(
    ctx,
    "M49 43Q28 26 32 7L51 23 65 6 66 33 84 22Q80 40 64 46Z",
    "#559333",
  );
  oval(ctx, 50, 56, 31, 37, -0.1, "#aa2047");
  oval(ctx, 47, 53, 27, 33, -0.1, "#fa4777");
  oval(ctx, 35, 41, 6, 14, 0.5, "#ff9fb1");
  for (const [x, y, a] of [
    [23, 56, -0.7],
    [53, 48, 0.2],
    [73, 55, 0.8],
    [38, 74, -0.4],
    [62, 79, 0.6],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    shape(ctx, "M0 5Q-15-2-9-20Q-5-9 7-7Z", "#cf325d");
    shape(ctx, "M-1 2Q-12-8-8-20Q-4-7 6-6Z", "#b8d542");
    ctx.restore();
  }
}

function saladCrop(ctx: CanvasRenderingContext2D, kind: string) {
  const lettuce = kind === "alface";
  const beet = kind === "beterraba";
  const leaf =
    "M0 0Q-21-12-15-26Q-22-40-10-40Q-1-55 10-40Q22-40 15-25Q21-10 0 0Z";
  for (let i = 0; i < (lettuce ? 13 : 5); i++) {
    ctx.save();
    ctx.translate(50, lettuce ? 53 : 50);
    ctx.rotate(lettuce ? i * 2.4 : (i - 2) * 0.51);
    const size = lettuce ? 1 - i * 0.053 : 0.84;
    ctx.scale(size, size);
    shape(
      ctx,
      leaf,
      lettuce
        ? i < 6
          ? "#6fad32"
          : i < 10
            ? "#a9d943"
            : "#def579"
        : "#64a840",
    );
    line(ctx, leaf, "#315c2b", 2.4);
    line(
      ctx,
      "M0 0V-35M0-15L-10-25M0-22L9-31",
      beet ? "#a53762" : "#d6ee89",
      2.5,
    );
    ctx.restore();
  }
  if (lettuce) return;
  const bulb =
    "M50 47C24 40 18 68 37 79Q49 84 45 94Q49 94 55 83C84 75 79 41 50 47Z";
  shape(ctx, bulb, beet ? "#942354" : "#fff2dc");
  shape(
    ctx,
    "M27 62C29 41 46 46 50 47C66 42 75 55 73 66Q51 76 27 62Z",
    beet ? "#bd3366" : "#ed3d50",
  );
  line(ctx, bulb, "#682639", 2.5);
  line(ctx, "M34 61Q37 52 45 53", "#ffc1be", 4);
}

const salad: Record<string, Painter> = {
  alface: (ctx) => saladCrop(ctx, "alface"),
  rabanete: (ctx) => saladCrop(ctx, "rabanete"),
  beterraba: (ctx) => saladCrop(ctx, "beterraba"),
};

const illustrations: Record<string, Painter> = {
  ...salad,
  ...rootPlants,
  ...gardenPlants,
  mutante: fruitPlants.mutante,

  "copo-de-leite": vegetables["copo-de-leite"],
  ...fruitArt,
  mirtilo: blueberries,
  pitaya: dragonFruit,

  abobora: pumpkin,
  "abobora-gigante": giantPumpkin,
  tulipa: vegetables.tulipa,
  melancia: watermelon,
  amendoim: peanut,
  cenoura: carrot,
  espinafre: spinach,
  morango: strawberry,
};
function drawSeeds(ctx: CanvasRenderingContext2D, key: string) {
  oval(ctx, 50, 82, 19, 5.2, 0, "#825934");
  if (key === "milho") {
    shape(
      ctx,
      "M34 73Q38 65 48 69L51 78 41 83ZM52 76Q58 69 66 74L62 85 53 83Z",
      "#674122",
    );
    shape(
      ctx,
      "M37 73Q40 68 46 71L48 77 42 80ZM54 77Q58 72 63 75L60 82 55 81Z",
      "#ffb312",
    );
    line(ctx, "M40 73L44 72M57 77L60 76", "#fff992", 2.4);
  } else if (key === "arroz" || key === "trigo") {
    for (const [x, y, a] of [
      [39, 76, -0.8],
      [51, 74, 0.3],
      [60, 79, 1.1],
    ]) {
      oval(ctx, x, y, 4.2, 8.5, a, "#774926");
      oval(ctx, x, y - 1, 2.8, 6.7, a, "#fff1b6");
    }
  } else if (
    key === "melancia" ||
    key === "girassol" ||
    key === "abobora" ||
    key === "abobora-gigante"
  ) {
    const pale = key.startsWith("abobora");
    for (const [x, y, a] of [
      [42, 76, -0.65],
      [58, 78, 0.55],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      shape(ctx, "M0-11Q13 6 0 9Q-13 6 0-11Z", "#532c1e");
      shape(ctx, "M0-8Q9 5 0 7Q-9 5 0-8Z", pale ? "#ffe9a2" : "#2b2024");
      line(
        ctx,
        key === "girassol" ? "M0-6V6" : "M-1-4L-2 2",
        pale ? "#fffcda" : "#d4b9a5",
        1.8,
      );
      ctx.restore();
    }
  } else {
    oval(ctx, 46, 77, 7.2, 4.4, -0.48, "#68482d");
    oval(ctx, 46, 75.7, 5.7, 3.3, -0.48, "#f4d58b");
    oval(ctx, 58, 81, 5.9, 3.5, -0.25, "#624230");
    oval(ctx, 58, 79.7, 4.4, 2.5, -0.25, "#edbf72");
  }
}

export function drawCrop(
  ctx: CanvasRenderingContext2D,
  key: string,
  x: number,
  y: number,
  size: number,
  phase = "ready",
) {
  ctx.save();
  if (phase === "early" && !cropHeights.has(key) && !usesTrellis(key))
    size *= earlyFruitScale;
  ctx.translate(x - size / 2, y - size);
  ctx.scale(size / 100, size / 100);
  if (usesTrellis(key)) {
    drawTrellis(ctx, key, phase);
  } else if (phase === "seed") {
    drawSeeds(ctx, key);
  } else if (phase === "rotten") {
    shape(
      ctx,
      "M44 87Q49 67 36 52Q29 44 21 49Q29 39 40 48Q53 58 52 72Q57 64 66 63Q74 63 79 70Q66 66 53 83Z",
      "#74673d",
    );
    shape(
      ctx,
      "M48 83Q35 75 29 65Q24 65 19 67Q25 75 31 76Q37 83 48 85Z",
      "#9d7c48",
    );
    oval(ctx, 57, 87, 6.8, 4, 0.3, "#75603f");
  } else {
    if (cropHeights.has(key))
      ctx.drawImage(ripePlant(key, phase), 0, 0, 100, 100);
    else if (phase === "growing1" || phase === "growing2")
      growingPlant(ctx, key, phase);
    else if (Object.hasOwn(illustrations, key)) {
      const sprite = ripePlant(key);
      ctx.drawImage(sprite, 0, 0, 100, 100);
    }
  }
  ctx.restore();
}

// O produto da banca e o pé no canteiro têm silhuetas diferentes.
const products: Record<string, Painter> = {
  ...salad,
  trigo: wheatBundle,
  ...vegetables,
  ...fruitPlants,
  ...rootProducts,
  ...gardenProducts,
};
const mature = new Map<string, HTMLCanvasElement>();
function ripePlant(key: string, phase = "ready") {
  const id = cropHeights.has(key) ? key + "/" + phase : key;
  const cached = mature.get(id);
  if (cached) return cached;
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 180;
  const c = context2D(sprite);
  c.scale(1.8, 1.8);
  // Ao amadurecer, a planta conserva folhas e caule. A tinta delimita
  // cada silhueta contra os sulcos, uma única vez por espécie.
  c.filter = "saturate(132%)";
  if (cropHeights.has(key)) tallPlant(c, key, phase);
  else illustrations[key](c);
  const ink = document.createElement("canvas");
  ink.width = ink.height = 180;
  const g = context2D(ink);
  const outline = cropHeights.has(key) ? 2.4 : 4;
  for (let a = 0; a < 2 * Math.PI; a += Math.PI / 4)
    g.drawImage(sprite, outline * Math.cos(a), outline * Math.sin(a));
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#48341f";
  g.fillRect(0, 0, 180, 180);
  c.resetTransform();
  c.filter = "none";
  c.globalCompositeOperation = "destination-over";
  c.drawImage(ink, 0, 0);
  mature.set(id, sprite);
  return sprite;
}

function growingPlant(
  ctx: CanvasRenderingContext2D,
  key: string,
  phase: string,
) {
  if (phase === "growing1") {
    const sprout =
      "M50 85Q47 66 31 53Q50 48 54 72Q63 49 81 49Q76 70 54 77L54 85Z";
    shape(ctx, sprout, "#78b32e");
    line(ctx, sprout, "#345129", 3.2);
    shape(ctx, "M53 78Q46 62 33 55Q47 60 53 73Z", "#cdf064");
    return;
  }
  if (Object.hasOwn(rootPlants, key)) return drawYoungRoots(ctx, key);
  if (Object.hasOwn(gardenPlants, key)) return drawYoungGarden(ctx, key);
  if (key === "cenoura") {
    ctx.translate(14, 36);
    ctx.scale(0.72, 0.72);
    return carrotLeaves(ctx);
  }
  if (key === "abacaxi") {
    shape(
      ctx,
      "M50 87L11 42 38 59 28 23 48 50 58 17 59 47 79 31 65 61 90 49Z",
      "#3b763d",
    );
    shape(ctx, "M50 87L25 52 46 66 36 39 51 59 57 28 56 71 77 55Z", "#9ec642");
    return;
  }
  if (key === "mutante") {
    ctx.translate(18, 30);
    ctx.scale(0.64, 0.64);
    return fruitPlants.mutante(ctx);
  }
  if (["tulipa", "girassol", "copo-de-leite"].includes(key)) {
    shape(
      ctx,
      "M49 89Q25 76 20 49L45 70 47 33 54 36 55 67Q64 48 84 42Q76 79 49 89Z",
      "#478738",
    );
    shape(ctx, "M48 86L23 52 39 63ZM55 83Q72 71 83 44Z", "#92cf45");
    shape(ctx, "M50 46C38 40 40 25 47 17Q65 28 50 46Z", "#d2dfeb");
    shape(ctx, "M48 43Q33 32 47 17Q55 29 48 43Z", "#fffef7");
    return;
  }
  if (key === "abobora-gigante") {
    shape(
      ctx,
      "M43 78L13 61 17 49 34 53 27 30Q53 29 53 56Q68 36 88 39L80 58 92 64 59 82Z",
      "#427536",
    );
    line(ctx, "M26 56L49 72 77 49M35 39L49 72", "#94bb46", 3);
    oval(ctx, 53, 74, 22, 14, 0, "#52802d");
    oval(ctx, 53, 72, 13, 13, 0, "#9fba38");
    return;
  }
  shape(ctx, "M47 86Q49 64 45 37L50 28Q55 60 53 86Z", "#54834c");
  for (const [lx, ly, a] of [
    [37, 57, -0.9],
    [60, 48, 0.9],
    [42, 37, -0.6],
    [57, 32, 0.6],
  ])
    oval(ctx, lx, ly, 6, 12, a, "#799c58");
  if (Object.hasOwn(fruitArt, key)) {
    const bud = key === "melao" ? "#ffcc38" : "#fff6d7";
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      oval(ctx, 47 + 7 * Math.cos(a), 27 + 7 * Math.sin(a), 6, 4.8, a, bud);
    }
    oval(ctx, 47, 27, 5, 5, 0, "#de8d1d");
  }
}
export function renderSeed(canvas: HTMLCanvasElement, key: string) {
  canvas.width = canvas.height = 144;
  const c = context2D(canvas);
  c.scale(1.44, 1.44);
  if (Object.hasOwn(products, key)) products[key](c);
  canvas.dataset.sprite = key;
}
