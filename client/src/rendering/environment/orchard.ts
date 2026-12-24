import { season } from "../../engine/seasons.ts";
import { shape as fill, oval, line as stroke } from "./shapes.ts";

type Context = CanvasRenderingContext2D;
type Ponto = readonly [x: number, y: number];
type Painter = (ctx: Context, pronto: boolean) => void;

const casca = "#593923";
const foliage = "#304728";

// Substitui só os verdes e os tons da copa da cerejeira. Os frutos preservam a cor.
const tons: Record<string, string> = {
  "#bf6986": "#467c39",
  "#e393a3": "#659e3b",
  "#ffc1c7": "#98c74a",
  "#ffe1d4": "#c5e56d",
};
function pigmento(cor: string) {
  const clima = season();
  if (clima === "summer") return cor;
  const original = clima === "spring" ? cor : (tons[cor] ?? cor);
  const rgb = Number.parseInt(original.slice(1), 16);
  const r = rgb >> 16,
    g = (rgb >> 8) & 255,
    b = rgb & 255;
  if (g <= r || g <= b) return cor;
  if (clima === "autumn")
    return `rgb(${1.68 * g - 63} ${0.58 * g + 0.58 * r - 35} ${0.38 * b + 11})`;
  if (clima === "winter") return `rgb(${1.28 * g - 53} ${g + 9} ${g + 19})`;
  return `rgb(${0.91 * r} ${1.08 * g} ${b + 23})`;
}
function shape(ctx: Context, d: string, cor: string) {
  fill(ctx, d, pigmento(cor));
}
function line(ctx: Context, d: string, cor: string, largura: number) {
  stroke(ctx, d, pigmento(cor), largura);
}

function neve(ctx: Context, x: number, y: number, w: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 32, Math.min(1, w / 28));
  const borda =
    "M-16 2Q-17-2-10-3Q-7-10 1-7Q11-9 13-3Q18-2 16 2Q15 5 11 4Q9 10 6 6L5 3Q-1 5-4 2Q-9 6-13 3Z";
  fill(ctx, borda, "#bdddf2");
  stroke(ctx, borda, "#5884a5", 1.05);
  fill(
    ctx,
    "M-15 1Q-15-2-9-2Q-7-8 1-6Q10-9 12-2Q16-1 15 2Q12 0 9 2Q7 1 4 1Q0 3-4 0Q-9 4-15 1Z",
    "#fffffc",
  );
  ctx.restore();
}
function flor(
  ctx: Context,
  x: number,
  y: number,
  tamanho: number,
  cor: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(tamanho, tamanho);
  oval(ctx, 0, 1, 3.8, 3.5, 0, "#4e3d3657");
  for (let i = 0; i < 5; i++) {
    ctx.rotate((2 * Math.PI) / 5);
    oval(ctx, 0, -2, 1.6, 2, 0, cor);
  }
  oval(ctx, 0, 0, 1.4, 1.4, 0, "#ffc032");
  ctx.restore();
}

// Camada entre a copa e os frutos, no mesmo sistema de 100 × 100 da árvore.
function estacao(
  ctx: Context,
  copas: readonly [number, number, number][],
  floracao = true,
) {
  switch (season()) {
    case "summer":
      return;
    case "winter":
      for (const [x, y, w] of copas) neve(ctx, x, y, w);
      fill(
        ctx,
        "M16 91Q23 86 29 87Q32 83 43 89Q51 91 56 89Q62 82 71 87Q79 86 86 91Q78 94 69 93Q58 97 46 95Q25 96 16 91Z",
        "#a4c9e5",
      );
      fill(
        ctx,
        "M15 90Q21 87 27 87Q34 82 42 88Q47 90 53 90Q61 80 70 86Q78 85 85 90Q75 92 68 91Q56 95 42 92Q29 94 15 90Z",
        "#f4fcff",
      );
      break;
    case "spring":
      if (floracao) {
        for (const [x, y] of copas) {
          flor(ctx, x - 3, y + 6, 0.95, "#fff0fa");
          flor(ctx, x + 3, y + 4, 0.73, "#ffa6c9");
          flor(ctx, x + 2, y + 10, 0.5, "#fffaf1");
        }
      }
      for (const x of [24, 70, 76]) {
        const y = x === 70 ? 93 : 89;
        fill(ctx, `M${x} ${y}q-6-1-5-5q3 0 5 5q1-5 6-4q-1 4-6 4Z`, "#518541");
        flor(ctx, x, y - 4, 0.68, x === 70 ? "#ffb6c9" : "#fffaf0");
      }
      break;
    case "autumn":
      for (const [i, [x, y]] of [
        [19, 88],
        [26, 86],
        [35, 92],
        [67, 91],
        [75, 89],
        [81, 86],
        [61, 95],
        [42, 96],
        [26, 93],
        [13, 91],
        [55, 94],
        [73, 94],
      ].entries()) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(x) * 0.54);
        fill(ctx, "M-5 1Q-1-4 5 0Q1 5-5 1Z", "#823c26");
        fill(
          ctx,
          "M-5 0Q-1-4 5 0Q1 3-5 0Z",
          ["#ffbf35", "#ef7435", "#cf4424"][i % 3],
        );
        stroke(ctx, "M-6 0L1 0", "#923f25", 0.58);
        ctx.restore();
      }
      break;
  }
}

function desenho(pintar: Painter): Painter {
  return (ctx, pronto) => {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    pintar(ctx, pronto);
    ctx.restore();
  };
}

function recorte(
  ctx: Context,
  d: string,
  cor: string,
  contorno = foliage,
  largura = 2.2,
) {
  shape(ctx, d, cor);
  line(ctx, d, contorno, largura);
}

function tronco(
  ctx: Context,
  d: string,
  sombra: string,
  luz: string,
  veios: string,
) {
  shape(ctx, d, "#a76a3d");
  shape(ctx, sombra, "#78492f");
  shape(ctx, luz, "#d29a58");
  line(ctx, veios, "#83502f", 1.35);
  line(ctx, d, casca, 2.2);
}

function folha(
  ctx: Context,
  x: number,
  y: number,
  angulo: number,
  cor: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angulo);
  shape(ctx, "M-4 0Q-1-4 4-1Q1 3-4 0Z", cor);
  ctx.restore();
}

function brotos(
  ctx: Context,
  pontos: readonly Ponto[],
  clara: string,
  escura: string,
) {
  for (const [x, y] of pontos) {
    folha(ctx, x - 2.7, y - 2, 0.52, clara);
    folha(ctx, x + 2.6, y - 3, -0.58, clara);
    folha(ctx, x + 1.2, y + 1.2, -0.02, escura);
  }
}

function maca(ctx: Context, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.7, 0.7);
  line(ctx, "M0-3.7Q0-6 1.8-7.3", casca, 1.4);
  shape(ctx, "M0-5Q-0.5-8.8-5.7-8.5Q-5.2-5.1 0-5Z", "#b1d65b");
  recorte(
    ctx,
    "M0-3.7C7.2-7.8 9.5 2.8 3.6 6.5Q1.7 7.3 0 6.3Q-2 7.2-4.1 5.8C-9.3 0.6-6.9-7.4 0-3.7Z",
    "#ff4835",
    "#712e26",
    1.6,
  );
  shape(
    ctx,
    "M-4 5Q5.4 5.1 5.8-2.1Q8.1 2.2 3.4 5.9Q2 6.4 0 5.8Q-2 6.6-4 5Z",
    "#bf342d",
  );
  line(ctx, "M-4 0Q-3.6-2.6-1.8-2.6", "#ffbd8c", 1.75);
  ctx.restore();
}

const macieira = desenho((ctx, ready) => {
  // A bifurcação fica à vista mesmo quando os galhos estão carregados.
  tronco(
    ctx,
    "M36 90Q48 82 43 69L26 54L31 50L47 61L45 36L52 36L54 58L69 43L74 48Q58 66 56 71Q54 83 63 89L53 88L49 92L44 89Z",
    "M49 91Q54 79 50 68L71 46L73 48Q58 66 56 71Q54 83 62 89L53 87Z",
    "M41 88Q50 79 44 67L32 56L47 65Q52 78 45 86Z",
    "M47 69Q51 74 49 80M54 71L53 77M48 84L45 88",
  );
  oval(ctx, 48, 75, 1.7, 2.7, -0.24, "#72402a");
  const lime = ["#427731", "#75ab38", "#acda46", "#e1f57a"] as const;
  const green = ["#295c39", "#4d923a", "#92c747", "#cae963"] as const;
  ramo(ctx, 42, 38, 60, 40, green);
  ramo(ctx, 71, 42, 39, 40, green);
  ramo(ctx, 28, 49, 43, 35, lime);
  ramo(ctx, 51, 26, 49, 41, lime);
  ramo(ctx, 52, 47, 32, 25, green);
  estacao(ctx, [
    [50, 12, 36],
    [25, 25, 25],
    [72, 30, 28],
    [26, 39, 29],
    [52, 42, 21],
  ]);
  if (!ready) return;
  for (const [x, y] of [
    [38, 28],
    [58, 21],
    [73, 40],
    [19, 51],
    [36, 57],
    [54, 49],
  ]) {
    maca(ctx, x, y);
  }
});

function manga(ctx: Context, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.71, 0.71);
  line(ctx, "M-1-5Q-3-8-1.4-9.5", "#4c5a27", 1.45);
  recorte(
    ctx,
    "M-1-6Q3.5-7.7 6-4.1C9.8 2.6 5.7 9.4 1.1 8.2Q-2.3 7.5-2.8 3.8Q-6 1.2-5.3-2.1Q-5-4.8-1-6Z",
    "#ffb53e",
    "#7f4828",
    1.55,
  );
  shape(
    ctx,
    "M-1.6 4.4Q4.8 6.1 5.8-4.1Q10 2.6 4.9 7.1Q1.2 10.4-1.6 4.4Z",
    "#e8802d",
  );
  shape(
    ctx,
    "M-4.3-2Q-3.5-5.5 1.2-5.5L2.8-3Q-0.7-2.1-1.3 0Q-3.4 1.5-4.3-2Z",
    "#f58154",
  );
  line(ctx, "M-3-2.4Q-2.2-4-0.5-4", "#ffe9a5", 1.7);
  ctx.restore();
}

function mangoLeaves(ctx: Context, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  const fan =
    "M-19 8Q-16-3-9-4Q-5-11 3-9Q13-10 19 6L13 3L15 10Q8 8 5 4L2 12Q-3 10-5 4L-12 11L-11 4Z";
  recorte(ctx, fan, "#266349", foliage, 1.45);
  shape(
    ctx,
    "M-17 5Q-10-7-2-6Q9-13 17 3L8-1L12 7L2 0L1 9L-4 0L-10 8L-8 0Z",
    "#479754",
  );
  shape(
    ctx,
    "M-13 1Q-9-5-4-5Q1-12 12-3Q7-5 3-4L8 0Q1-3-2-2L-1 4L-5-3Z",
    "#86c449",
  );
  shape(ctx, "M-7-3Q-3-8 4-7Q-2-6-3-4Z", "#c7ea69");
  ctx.restore();
}

const mangueira = desenho((ctx, ready) => {
  tronco(
    ctx,
    "M33 89Q51 82 40 64Q25 59 20 45L26 42Q33 54 45 54L49 34L57 36L54 56Q71 51 77 38L82 42Q78 59 56 65Q53 80 68 89L55 87L51 92L43 89Z",
    "M49 91Q54 81 49 64Q71 54 80 42Q77 58 56 65Q53 80 67 89L55 86Z",
    "M39 88Q50 78 42 63L31 55Q50 60 49 76L45 85Z",
    "M46 67Q50 77 45 82M54 81L59 86M58 60L66 56",
  );
  // Folhas compridas em leques sobrepostos e mangas pendentes em pares.
  for (const [x, y, size] of [
    [48, 43, 1.62],
    [24, 48, 1.13],
    [76, 45, 1.08],
    [35, 32, 1.28],
    [67, 32, 1.13],
    [50, 24, 1.14],
    [48, 45, 1.04],
  ]) {
    mangoLeaves(ctx, x, y, size);
  }
  estacao(ctx, [
    [49, 17, 34],
    [29, 27, 24],
    [71, 26, 26],
    [20, 42, 24],
    [49, 39, 26],
    [79, 39, 22],
  ]);
  if (!ready) return;
  for (const [x, y] of [
    [20, 59],
    [42, 42],
    [58, 56],
    [80, 53],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    line(ctx, "M0-12L-3-3M0-12L4-6", "#604521", 1.3);
    manga(ctx, 3.8, -2);
    manga(ctx, -3, 1);
    ctx.restore();
  }
});

function cerejas(ctx: Context, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.48, 0.48);
  line(ctx, "M-3 1Q0-3 1-7Q1.5-2 4 1", "#526043", 1.55);
  shape(ctx, "M0.8-6.8Q2.2-10.5 7.6-9.4Q5.7-6.6 0.8-6.8Z", "#b5d274");
  recorte(
    ctx,
    "M1.7 1.8C2-2.7 9-2.5 9 2C8.5 7.4 1.8 7.3 1.7 1.8Z",
    "#a72943",
    "#662740",
    1.45,
  );
  recorte(
    ctx,
    "M-7.7 1.2C-7.5-3.9 0.8-3.6 1 1.4C1.7 7.2-7.3 7.1-7.7 1.2Z",
    "#e04459",
    "#662740",
    1.45,
  );
  shape(
    ctx,
    "M-6.9 3.2Q-2.8 5.9 0.2 1.6Q1 5.5-3.9 5.5Q-5.8 5.5-6.9 3.2Z",
    "#b72748",
  );
  oval(ctx, -4.7, -0.5, 1.55, 0.95, -0.65, "#ffbbbd");
  oval(ctx, 4.3, 0.3, 1.05, 0.7, -0.48, "#f991a3");
  ctx.restore();
}

const cerejeira = desenho((ctx, pronto) => {
  tronco(
    ctx,
    "M39 89Q47 83 44 72Q43 67 36 62L24 56L28 51L42 56L41 44L46 41L50 58L61 48L69 46L71 51Q63 52 56 63Q53 69 55 82L60 89Q51 93 39 89Z",
    "M50 90Q53 84 50 73Q49 65 57 57Q64 49 70 49L70 51Q63 52 56 63Q53 69 55 82L60 89Z",
    "M43 86Q48 80 46 72Q44 64 36 60L29 55Q41 57 47 65Q51 76 46 87Z",
    "M47 69Q48 72 48 76M49 83L47 87M54 67L52 72",
  );
  const copa =
    "M8 49Q5 42 14 38Q13 29 23 27Q29 22 37 24Q40 16 48 17Q52 8 62 10Q73 10 77 19Q87 18 90 29Q96 36 90 44Q90 52 81 54Q80 60 70 57Q63 61 56 56Q49 62 41 60Q34 68 24 62Q16 66 11 59Q5 58 8 49Z";
  const sombra = "#bf6986";
  shape(ctx, copa, "#e393a3");
  shape(
    ctx,
    "M8 49Q20 51 26 44Q33 47 39 43Q46 49 54 44Q61 48 69 42Q80 44 91 34Q94 39 90 44Q90 52 81 54Q80 60 70 57Q63 61 56 56Q49 62 41 60Q34 68 24 62Q16 66 11 59Q5 58 8 49Z",
    sombra,
  );
  shape(
    ctx,
    "M16 39Q17 31 26 30Q32 25 40 28Q44 20 52 22Q55 13 63 14Q71 13 76 22Q83 21 88 31Q81 28 75 33Q67 28 60 34Q52 29 46 36Q37 32 31 39Q23 35 19 43Z",
    "#ffc1c7",
  );
  shape(
    ctx,
    "M42 30Q45 22 54 24Q55 16 63 16Q68 16 70 19Q61 17 58 27Q50 25 46 32Z",
    "#ffe1d4",
  );
  line(
    ctx,
    "M15 52Q21 48 26 51M34 43Q41 39 46 42M61 51Q67 47 72 50M76 36Q82 33 85 35",
    sombra,
    1.5,
  );
  line(ctx, copa, "#673d45", 2.2);
  if (!pronto) return;
  estacao(ctx, [
    [61, 15, 32],
    [78, 25, 28],
    [35, 30, 37],
    [19, 45, 19],
    [52, 45, 26],
  ]);
  const frutos: readonly Ponto[] = [
    [22, 42],
    [39, 53],
    [48, 28],
    [62, 42],
    [79, 40],
  ];
  for (const [x, y] of frutos) cerejas(ctx, x, y);
});

function laranja(ctx: Context, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.54, 0.54);
  line(ctx, "M0-4.8Q0.2-7.6 1.9-8.6", "#4f5c2f", 1.45);
  shape(ctx, "M0.4-6.2Q2.3-9.2 7.9-8.7Q5.9-5.1 0.4-6.2Z", "#8cc657");
  recorte(
    ctx,
    "M-6.5-0.2C-6.4-8.1 6.8-8 6.8 0C6.8 8.3-7 8.4-6.5-0.2Z",
    "#ffa72b",
    "#894a27",
    1.55,
  );
  shape(
    ctx,
    "M-4.8 3.6Q4.2 5.1 5.6-3.1Q9.1 4.4 1.8 5.9Q-2.6 6.7-4.8 3.6Z",
    "#e58028",
  );
  line(ctx, "M-4-1.9Q-3.2-4-1-4.1", "#ffdf88", 1.75);
  oval(ctx, 2.7, 2.7, 0.6, 0.55, 0, "#c98135");
  oval(ctx, 4.1, 1.4, 0.53, 0.53, 0, "#c98135");
  ctx.restore();
}

const citrus = desenho((ctx, pronto) => {
  tronco(
    ctx,
    "M41 89Q46 85 45 73L39 62L33 58L37 53L47 62L50 47L55 49L54 62L64 56L68 60L56 70Q54 84 59 89Q50 92 41 89Z",
    "M50 90Q53 82 51 70L65 58L67 60L56 70Q54 84 59 89Z",
    "M44 86Q48 81 46 73L48 69Q51 80 47 87Z",
    "M49 77L48 83M53 74L53 80",
  );
  const copa =
    "M22 50Q15 42 22 35Q21 24 34 22Q35 13 46 13Q56 7 62 16Q73 16 76 27Q85 29 83 40Q89 48 81 55Q83 63 74 67Q70 74 58 70Q50 76 43 70Q32 73 27 66Q16 63 22 50Z";
  shape(ctx, copa, "#459453");
  shape(
    ctx,
    "M22 49Q30 55 39 51Q47 59 55 53Q69 58 74 48Q81 47 83 40Q89 48 81 55Q83 63 74 67Q70 74 58 70Q50 76 43 70Q32 73 27 66Q16 63 22 49Z",
    "#317449",
  );
  shape(
    ctx,
    "M24 35Q25 26 37 26Q38 16 48 17Q55 12 61 19Q69 18 73 29Q79 32 78 38Q71 33 62 37Q55 31 46 37Q38 31 31 39Q25 39 24 35Z",
    "#78b952",
  );
  shape(
    ctx,
    "M31 29Q34 26 40 27Q42 19 48 20Q53 15 58 19Q52 20 49 25Q43 22 40 31Z",
    "#acdb66",
  );
  line(
    ctx,
    "M22 51Q28 46 34 48M37 61Q44 56 51 59M58 48Q65 42 72 46M65 62Q74 57 78 58",
    "#62a34e",
    1.65,
  );
  line(ctx, copa, foliage, 2.2);
  brotos(
    ctx,
    [
      [35, 35],
      [52, 25],
      [67, 32],
      [33, 59],
      [54, 51],
      [69, 64],
    ],
    "#a7cb56",
    "#77b34e",
  );
  const frutos: readonly Ponto[] = [
    [30, 44],
    [48, 39],
    [72, 45],
    [44, 62],
    [64, 57],
  ];
  if (pronto) {
    for (const [x, y] of frutos) laranja(ctx, x, y);
  }
});

function folhaDePalma(
  ctx: Context,
  angulo: number,
  escala: number,
  cor: string,
) {
  ctx.save();
  ctx.translate(56, 34);
  ctx.rotate(angulo);
  ctx.scale(escala, escala);
  recorte(
    ctx,
    "M0 0Q8-13 22-12Q35-11 42 2Q34-4 29-5L35 4L25-3L28 7L20-1L21 9L14 0L15 10L9 2L9 8L4 4Z",
    cor,
  );
  shape(ctx, "M3 0Q10-10 22-10Q33-9 38-2Q24-9 14-4Z", "#a1c953");
  line(ctx, "M2 1Q19-10 36-3M10-2L13 5M16-5L20 4M22-6L26 2", "#c3dc65", 1.3);
  ctx.restore();
}

function coco(ctx: Context, x: number, y: number, angulo: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angulo);
  recorte(
    ctx,
    "M-5.4-3.4Q-3.5-7.7 1.2-7Q7.5-5.7 6.6 1Q5.6 6.8 0.3 7.1Q-7.6 5.4-5.4-3.4Z",
    "#bb804c",
    casca,
    1.65,
  );
  shape(
    ctx,
    "M-3.8 3.9Q3.6 5.2 4.7-3.3Q7.7 0.5 3.3 5.4Q-0.7 7.7-3.8 3.9Z",
    "#945737",
  );
  line(ctx, "M-3.1 0Q-3.3-4.1-0.4-4.6M1.4 4.8L3 3.4", "#e1ad67", 1.35);
  ctx.restore();
}

const coqueiro = desenho((ctx, pronto) => {
  tronco(
    ctx,
    "M41 89Q43 77 45 67Q47 49 53 34L60 33Q53 51 54 68Q52 83 58 89Q51 93 41 89Z",
    "M50 91Q49 83 50 66Q51 44 57 34L60 33Q53 51 54 68Q52 83 58 89Z",
    "M43 88Q45 70 47 58Q49 43 54 37Q52 46 50 62Q47 77 47 89Z",
    "M47 55Q51 55 55 52M46 62Q50 63 54 60M45 69Q49 70 53 67M44 76Q48 77 53 74M43 83Q49 85 54 81",
  );
  folhaDePalma(ctx, -2.95, 0.94, "#548735");
  folhaDePalma(ctx, -1.84, 0.67, "#73ab3e");
  folhaDePalma(ctx, -0.86, 0.84, "#579c3d");
  folhaDePalma(ctx, 0.24, 0.93, "#65a53d");
  folhaDePalma(ctx, 2.67, 1.08, "#7db343");
  folhaDePalma(ctx, 0.93, 0.86, "#4b8c3a");
  estacao(
    ctx,
    [
      [32, 23, 27],
      [44, 16, 16],
      [80, 32, 28],
      [22, 39, 23],
    ],
    false,
  );
  if (pronto) {
    coco(ctx, 49, 39, 0.5);
    coco(ctx, 62, 41, -0.54);
    coco(ctx, 54, 46, 0.16);
  }
});

function folhaDeBanana(
  ctx: Context,
  d: string,
  cor: string,
  luz: string,
  veios: string,
) {
  recorte(ctx, d, cor);
  shape(ctx, luz, "#9bc64b");
  line(ctx, veios, "#c0da63", 1.2);
}

function banana(ctx: Context, x: number, y: number, angulo: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angulo);
  recorte(
    ctx,
    "M0-7Q2.4-7.2 2.2-4.9Q0.3 3 7 4.9Q8.7 5.5 8.2 7Q4.8 10-0.5 6.5Q-5.9 2.7-1.2-6.2Z",
    "#ffd248",
    "#745027",
    1.45,
  );
  shape(
    ctx,
    "M-2.1 1Q-0.8 5 5.9 6L7.4 6.7Q4.4 8.5 0 5.8Q-2 4.4-2.1 1Z",
    "#e8a43b",
  );
  line(ctx, "M-0.9-3.8Q-2.2-0.2-0.9 1.9", "#fff099", 1.35);
  ctx.restore();
}

const bananeira = desenho((ctx, pronto) => {
  const haste =
    "M41 89Q45 81 45 65Q43 50 46 39L54 38Q52 50 55 62Q53 74 59 88Q51 93 41 89Z";
  shape(ctx, haste, "#9bb654");
  shape(
    ctx,
    "M50 91Q51 80 49 68Q50 56 48 44L53 40Q52 49 55 62Q53 74 59 88Z",
    "#6c8d42",
  );
  shape(ctx, "M44 86Q48 79 46 62L47 54Q50 65 49 81L47 89Z", "#c7d469");
  line(
    ctx,
    "M46 61Q49 65 52 66M46 74Q49 77 53 79M44 86Q48 87 54 85",
    "#856844",
    1.45,
  );
  line(ctx, haste, casca, 2.2);

  folhaDeBanana(
    ctx,
    "M50 42Q31 38 25 23Q21 13 27 7Q42 7 48 21L43 23L49 23Q51 32 50 42Z",
    "#5b9d44",
    "M48 38Q35 29 28 10Q41 12 46 22L42 23L47 24Z",
    "M49 41Q37 31 28 11M39 25L33 24M43 31L38 31",
  );
  folhaDeBanana(
    ctx,
    "M49 43Q48 27 59 15Q69 7 78 9Q81 23 70 34L64 33L67 37Q58 42 49 43Z",
    "#499a42",
    "M52 40Q53 23 66 15Q72 11 76 11Q69 22 61 29Z",
    "M50 41Q59 28 75 12M57 32L58 25M62 27L68 27",
  );
  folhaDeBanana(
    ctx,
    "M49 44Q34 29 18 33Q9 35 6 45Q9 48 18 48L23 43L22 49L32 50L36 46L37 50Q44 50 49 44Z",
    "#69a948",
    "M9 43Q16 33 30 36Q39 38 46 44Q23 38 9 43Z",
    "M8 45Q24 37 47 44M22 40L18 45M33 41L30 47",
  );
  folhaDeBanana(
    ctx,
    "M50 44Q62 29 79 33Q90 36 94 48Q87 47 83 50L78 46L79 51L70 51L65 47L65 50Q56 48 50 44Z",
    "#4e9b44",
    "M54 43Q63 34 77 35Q85 37 90 43Q76 37 64 43Z",
    "M52 43Q73 37 90 46M66 41L71 47M76 42L82 47",
  );
  folhaDeBanana(
    ctx,
    "M49 43Q37 42 28 51Q18 62 21 72Q32 72 40 62L37 58L42 59Q46 51 49 43Z",
    "#529b43",
    "M23 68Q26 51 46 45Q37 53 32 61Z",
    "M23 69Q32 56 46 45M33 57L27 58M38 52L36 59",
  );
  folhaDeBanana(
    ctx,
    "M49 44Q42 31 47 19Q52 23 53 29Q56 38 49 44Z",
    "#87b74a",
    "M49 39Q46 32 47 23Q51 29 51 35Z",
    "M49 42Q51 35 48 24",
  );
  estacao(
    ctx,
    [
      [32, 13, 19],
      [68, 15, 23],
      [24, 37, 27],
      [76, 37, 24],
    ],
    false,
  );
  if (pronto) {
    ctx.save();
    ctx.translate(49, 43);
    ctx.scale(0.64, 0.64);
    ctx.translate(-49, -43);
    line(ctx, "M49 43Q55 48 60 48Q64 51 64 57", "#4c6532", 2.4);
    banana(ctx, 61, 55, 0.2);
    banana(ctx, 67, 54, -0.25);
    banana(ctx, 71, 56, -0.54);
    banana(ctx, 59, 62, 0.08);
    banana(ctx, 65, 64, -0.18);
    banana(ctx, 71, 63, -0.45);
    ctx.restore();
  }
});

// Pequenas massas sobrepostas dão volume às copas sem redesenhar
// folhas individuais a cada quadro. As frutas são a última camada.
function ramo(
  c: Context,
  x: number,
  y: number,
  w: number,
  h: number,
  paleta: readonly [string, string, string, string],
) {
  c.save();
  c.translate(x, y);
  c.scale(w / 40, h / 30);
  const [sombra, meio, luz, reflexo] = paleta;
  recorte(
    c,
    "M-18 3Q-23-5-14-8Q-10-15-3-13Q5-18 11-10Q19-10 18-2Q24 6 13 10Q8 16 2 13Q-6 17-11 11Q-19 11-18 3Z",
    sombra,
    foliage,
    1.65,
  );
  shape(
    c,
    "M-17 3Q-21-5-13-7Q-10-14-3-12Q5-17 11-9Q19-9 17-2Q20 4 12 5Q7 11 2 7Q-7 11-10 6Q-15 7-17 3Z",
    meio,
  );
  shape(
    c,
    "M-17-2Q-15-6-12-6Q-9-13-3-10Q3-16 10-8Q14-9 15-4Q8-6 6-2Q1-5-4 0Q-9-4-14 1Z",
    luz,
  );
  folha(c, -6, -7, -0.4, reflexo);
  folha(c, 1, -8, 0.25, reflexo);
  folha(c, 10, 1, -0.36, luz);
  folha(c, -7, 4, 0.35, luz);
  c.restore();
}

const goiabeira = desenho((c, pronto) => {
  tronco(
    c,
    "M39 89Q49 81 42 68L25 54L30 49L45 60L42 43L49 40L53 62L71 45L75 49Q56 67 55 73Q52 83 61 90Q49 93 39 89Z",
    "M51 90Q54 79 50 70L70 50Q55 69 55 74Q52 83 60 89Z",
    "M44 88Q51 81 44 66Q53 76 47 88Z",
    "M48 69Q52 75 50 81M56 64L63 59",
  );
  const p = ["#36734a", "#589a45", "#92c852", "#cde971"] as const;
  ramo(c, 53, 44, 57, 40, p);
  ramo(c, 31, 33, 41, 33, p);
  ramo(c, 71, 39, 39, 39, p);
  ramo(c, 52, 25, 42, 37, p);
  ramo(c, 32, 50, 45, 32, p);
  ramo(c, 58, 48, 38, 33, p);
  estacao(c, [
    [52, 12, 34],
    [30, 22, 33],
    [73, 26, 30],
    [26, 40, 25],
    [55, 39, 29],
  ]);
  if (!pronto) return;
  for (const [x, y] of [
    [23, 47],
    [43, 26],
    [54, 55],
    [77, 42],
    [62, 32],
    [37, 58],
  ]) {
    c.save();
    c.translate(x, y);
    recorte(c, "M-1-4Q-5 0-3 3Q0 6 3 3Q5 0 1-4Z", "#e6dd54", "#675426", 0.95);
    shape(c, "M-3 2Q2 3 2-2Q5 3 0 4Z", "#dda331");
    oval(c, -1.3, -0.6, 0.9, 1.35, 0.35, "#fff8be");
    line(c, "M-1 3L0 4L1 3", casca, 0.8);
    c.restore();
  }
});

const cajueiro = desenho((c, pronto) => {
  tronco(
    c,
    "M34 89Q49 80 39 72Q24 66 20 52L26 49Q31 59 43 61L56 45L62 50L53 65Q69 60 73 50L79 55Q74 67 54 73Q48 82 62 89Q48 93 34 89Z",
    "M45 89Q52 80 47 71Q72 63 76 55L78 55Q74 66 54 73Q49 82 60 89Z",
    "M39 88Q51 78 36 69L29 62Q53 72 43 87Z",
    "M50 74L48 84M34 64L41 67",
  );
  const p = ["#255a3b", "#41884c", "#79b543", "#bee565"] as const;
  ramo(c, 51, 35, 67, 41, p);
  ramo(c, 76, 45, 42, 36, p);
  ramo(c, 24, 48, 42, 32, p);
  ramo(c, 36, 33, 48, 30, p);
  ramo(c, 61, 31, 43, 30, p);
  ramo(c, 50, 49, 48, 33, p);
  estacao(c, [
    [47, 20, 52],
    [22, 35, 30],
    [76, 33, 30],
    [52, 39, 29],
  ]);
  if (!pronto) return;
  for (const [x, y] of [
    [17, 52],
    [36, 37],
    [45, 58],
    [60, 43],
    [81, 51],
    [68, 29],
  ]) {
    c.save();
    c.translate(x, y);
    recorte(c, "M-1-4C-2-1-6 3-2 4Q4 5 3 1L1-4Z", "#fa5431", "#74311c", 0.9);
    shape(c, "M-1-4L1-4Q1 0-2 2Q-3 0-1-4Z", "#ffba37");
    recorte(c, "M0 4Q3 4 2 6Q1 8-1 7L-1 6Q1 6 0 4Z", "#bd9a6c", "#523625", 0.8);
    c.restore();
  }
});

const cajazeira = desenho((c, pronto) => {
  tronco(
    c,
    "M39 89Q47 83 46 63L28 45L31 41L47 53L48 29L54 30L53 56L71 39L75 43L55 64Q53 84 62 89Q51 92 39 89Z",
    "M50 90L51 62L72 41L74 43L55 64Q53 84 61 89Z",
    "M43 87Q49 76 47 60Q52 73 46 87Z",
    "M50 65L49 82M53 78L55 85",
  );
  const p = ["#46672c", "#779538", "#afc844", "#def582"] as const;
  ramo(c, 51, 31, 51, 45, p);
  ramo(c, 69, 42, 43, 34, p);
  ramo(c, 29, 39, 40, 33, p);
  ramo(c, 53, 20, 39, 31, p);
  ramo(c, 45, 41, 40, 32, p);
  estacao(c, [
    [53, 10, 30],
    [32, 25, 24],
    [67, 31, 28],
    [41, 35, 21],
  ]);
  brotos(
    c,
    [
      [23, 49],
      [61, 36],
      [49, 26],
      [81, 52],
    ],
    p[2],
    p[0],
  );
  if (!pronto) return;
  for (const [x, y] of [
    [26, 46],
    [48, 47],
    [63, 23],
    [73, 47],
    [40, 27],
  ]) {
    line(c, `M${x} ${y - 4}v7`, "#63522a", 1.1);
    for (const [dx, dy] of [
      [-2, 0],
      [2, 1],
      [0, 4],
    ]) {
      oval(c, x + dx, y + dy, 2.25, 3, dx * 0.17, "#875022");
      oval(c, x + dx, y + dy, 1.7, 2.4, dx * 0.17, "#ffb618");
      oval(c, x + dx - 0.55, y + dy - 0.9, 0.8, 1.1, 0.1, "#fff287");
    }
  }
});

export const orchard: Record<string, Painter> = {
  goiabeira,
  cajueiro,
  cajazeira,
  macieira,
  mangueira,
  coqueiro,
  bananeira,
  cerejeira,
  citrus,
};
