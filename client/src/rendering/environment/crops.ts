import { fruitPlants } from "./fruitPlants.ts";
import { fruitArt } from "./fruits.ts";
import { line, oval, shape } from "./shapes.ts";
import { vegetables } from "./vegetables.ts";

// Ilustrações em coordenadas locais, usadas na sementeira e nos canteiros.
function corn(ctx: CanvasRenderingContext2D) {
  shape(ctx, "M48 83Q45 46 51 10Q57 48 53 85Z", "#4a6830");
  shape(ctx, "M51 67Q32 38 7 42Q29 45 44 74Z", "#61823a");
  shape(ctx, "M50 55Q24 32 26 17Q38 24 53 49Z", "#8d9b43");
  shape(ctx, "M53 49Q65 19 84 14Q74 30 55 56Z", "#456d35");
  shape(ctx, "M50 75Q70 38 91 37Q75 52 55 78Z", "#71923c");
  ctx.save();
  ctx.translate(52, 49);
  ctx.rotate(0.22);
  oval(ctx, 0, 0, 11, 25, 0, "#d49932");
  oval(ctx, -2, -2, 8, 22, 0, "#f1c64a");
  for (let j = -3; j <= 3; j++)
    for (let i = -1; i <= 1; i++) {
      oval(
        ctx,
        i * 4.5,
        j * 5.4,
        1.7,
        2,
        0,
        (i + j) % 2 ? "#ffe280" : "#dba73b",
      );
    }
  ctx.restore();
  shape(
    ctx,
    "M49 76Q34 61 35 43Q46 49 50 64Q59 53 64 39Q69 63 49 76Z",
    "#57833e",
  );
  shape(ctx, "M48 76Q39 57 36 48Q47 61 50 72Z", "#a4b45c");
}
function bean(ctx: CanvasRenderingContext2D) {
  shape(
    ctx,
    "M43 87Q54 51 48 24Q45 12 58 12Q64 14 59 18Q62 13 56 15Q51 19 53 25Q60 51 48 87Z",
    "#4d6437",
  );
  const leaves = [
    [38, 62, -0.75],
    [59, 58, 0.75],
    [35, 38, -0.8],
    [62, 32, 0.65],
    [48, 24, -0.45],
  ];
  for (const [x, y, a] of leaves) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    shape(ctx, "M0 6Q-18-1-13-15Q3-12 2 5Z", "#587d46");
    shape(ctx, "M0 6Q7-13 20-12Q21 1 0 6Z", "#819449");
    ctx.restore();
  }
  shape(ctx, "M50 37Q33 58 35 76Q48 71 50 37Z", "#99a455");
  shape(ctx, "M56 45Q72 54 68 76Q59 71 56 45Z", "#647d3a");
  oval(ctx, 48, 22, 4, 2, -0.65, "#d5a2b2");
  oval(ctx, 53, 22, 4, 2, 0.7, "#e8c9d3");
}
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
function carrot(ctx: CanvasRenderingContext2D) {
  shape(
    ctx,
    "M46 45Q34 31 31 14L36 18L36 7Q45 19 48 39Q46 23 52 11L55 15L62 3Q64 20 53 40Q66 27 77 26L73 32L82 30Q76 41 54 48Z",
    "#5c8745",
  );
  shape(
    ctx,
    "M49 45Q47 20 55 12Q53 26 52 43Q66 30 74 30Q64 40 52 47Z",
    "#8daa57",
  );
  shape(
    ctx,
    "M31 88Q29 72 40 45Q43 35 52 38Q65 40 64 49Q58 69 31 88Z",
    "#c67232",
  );
  shape(
    ctx,
    "M31 87Q35 68 42 47Q43 38 50 39Q59 39 58 47Q52 67 31 87Z",
    "#ec9341",
  );
  shape(
    ctx,
    "M40 55l10 4-2 2-9-4Zm12 7 7 1-3 3-5-2Zm-16 8 8 2-2 2-7-2Z",
    "#bd702f",
  );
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
function rice(ctx: CanvasRenderingContext2D) {
  shape(
    ctx,
    "M45 84Q36 59 19 48Q43 56 48 77Q47 48 39 29Q53 44 52 75Q66 48 80 46Q63 62 55 86Z",
    "#728d48",
  );
  for (const [dx, dy] of [
    [-14, 5],
    [1, 0],
    [12, 8],
  ]) {
    ctx.save();
    ctx.translate(dx, dy);
    shape(
      ctx,
      "M49 80Q54 46 50 28Q46 14 36 12Q50 9 55 26Q59 47 53 80Z",
      "#a99a53",
    );
    for (const [x, y] of [
      [39, 14],
      [44, 17],
      [47, 22],
      [50, 27],
      [51, 32],
      [53, 37],
    ]) {
      oval(ctx, x - 2, y - 1, 2.5, 5, -0.58, "#d1a74d");
      oval(ctx, x + 1, y - 4, 2.4, 5, 0.37, "#ead187");
    }
    ctx.restore();
  }
}
function berries(ctx: CanvasRenderingContext2D, grape: boolean) {
  shape(ctx, "M50 51Q43 38 50 8L56 10Q48 25 55 51Z", "#6a4225");
  shape(
    ctx,
    "M50 38Q16 39 12 13Q46 6 50 38M52 38Q56 9 88 13Q85 35 52 38",
    "#376f42",
  );
  shape(ctx, "M48 34L16 15Q42 12 48 34M53 36L84 15Q66 12 53 36", "#8cc641");
  const bunch = grape
    ? [
        [50, 79],
        [41, 65],
        [60, 65],
        [32, 51],
        [50, 51],
        [68, 51],
        [23, 36],
        [41, 36],
        [59, 36],
        [77, 36],
      ]
    : [
        [26, 49],
        [53, 42],
        [76, 56],
        [44, 69],
        [63, 72],
      ];
  for (const [x, y] of bunch) {
    const r = grape ? 11 : 16;
    oval(ctx, x, y, r, r, 0, grape ? "#512354" : "#1c2c5d");
    oval(
      ctx,
      x - 1,
      y - 2,
      r * 0.88,
      r * 0.8,
      0,
      grape ? "#9e4fbe" : "#4e70c5",
    );
    if (!grape) {
      ctx.save();
      ctx.translate(x + 3, y + 3);
      shape(ctx, "M-6-4L-1-3 2-7 3-2 7 1 2 2 0 6-2 2-7 1-3-1Z", "#203669");
      ctx.restore();
    }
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

const illustrations: Record<string, (ctx: CanvasRenderingContext2D) => void> = {
  mutante: fruitPlants.mutante,
  girassol: vegetables.girassol,
  "copo-de-leite": vegetables["copo-de-leite"],
  ...fruitArt,
  mirtilo: (ctx) => berries(ctx, false),
  uva: (ctx) => berries(ctx, true),
  pitaya: dragonFruit,
  milho: corn,
  feijao: bean,
  abobora: pumpkin,
  "abobora-gigante": giantPumpkin,
  tulipa: vegetables.tulipa,
  melancia: watermelon,
  amendoim: peanut,
  cenoura: carrot,
  espinafre: spinach,
  morango: strawberry,
  arroz: rice,
};
export function drawCrop(
  ctx: CanvasRenderingContext2D,
  key: string,
  x: number,
  y: number,
  size: number,
  phase = "ready",
) {
  ctx.save();
  ctx.translate(x - size / 2, y - size);
  ctx.scale(size / 100, size / 100);
  if (phase === "seed") {
    oval(ctx, 50, 82, 19, 5.2, 0, "#825934");
    oval(ctx, 46, 77, 7.2, 4.4, -0.48, "#68482d");
    oval(ctx, 46, 75.7, 5.7, 3.3, -0.48, "#f4d58b");
    oval(ctx, 58, 81, 5.9, 3.5, -0.25, "#624230");
    oval(ctx, 58, 79.7, 4.4, 2.5, -0.25, "#edbf72");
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
    if (phase === "growing1" || phase === "growing2")
      growingPlant(ctx, key, phase);
    else if (Object.hasOwn(illustrations, key)) {
      const sprite = ripePlant(key);
      ctx.drawImage(sprite, 0, 0, 100, 100);
    }
  }
  ctx.restore();
}

// O produto da banca e o pé no canteiro têm silhuetas diferentes.
const products: Record<string, (ctx: CanvasRenderingContext2D) => void> = {
  ...vegetables,
  ...fruitPlants,
};
const mature = new Map<string, HTMLCanvasElement>();
function ripePlant(key: string) {
  const cached = mature.get(key);
  if (cached) return cached;
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 180;
  const c = sprite.getContext("2d");
  if (!c) return sprite;
  c.scale(1.8, 1.8);
  // Ao amadurecer, a planta conserva folhas e caule. A tinta delimita
  // cada silhueta contra os sulcos, uma única vez por espécie.
  c.filter = "saturate(132%)";
  illustrations[key](c);
  const ink = document.createElement("canvas");
  ink.width = ink.height = 180;
  const g = ink.getContext("2d");
  if (!g) return sprite;
  for (let a = 0; a < 2 * Math.PI; a += Math.PI / 4)
    g.drawImage(sprite, 4 * Math.cos(a), 4 * Math.sin(a));
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#48341f";
  g.fillRect(0, 0, 180, 180);
  c.resetTransform();
  c.filter = "none";
  c.globalCompositeOperation = "destination-over";
  c.drawImage(ink, 0, 0);
  mature.set(key, sprite);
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
    const bud =
      key === "maracuja" ? "#fff19e" : key === "melao" ? "#ffcc38" : "#fff6d7";
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      oval(ctx, 47 + 7 * Math.cos(a), 27 + 7 * Math.sin(a), 6, 4.8, a, bud);
    }
    oval(ctx, 47, 27, 5, 5, 0, "#de8d1d");
  }
}
export function renderSeed(canvas: HTMLCanvasElement, key: string) {
  canvas.width = canvas.height = 144;
  const c = canvas.getContext("2d");
  if (!c) return;
  c.scale(1.44, 1.44);
  if (Object.hasOwn(products, key)) products[key](c);
  canvas.dataset.sprite = key;
}
