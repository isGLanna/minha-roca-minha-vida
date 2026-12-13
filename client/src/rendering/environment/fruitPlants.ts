import { icon } from "../canvas.ts";
import { line, oval, path, shape } from "./shapes.ts";

const outline = "#55341f";
const leafColor = "#394123";

function drawShape(
  c: CanvasRenderingContext2D,
  d: string,
  color: string | CanvasGradient,
  border = outline,
  width = 3.2,
) {
  shape(c, d, color);
  line(c, d, border, width);
}

function fruit(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  a: number,
  color: string,
  border = outline,
  width = 3.2,
) {
  oval(c, x, y, rx, ry, a, color);
  c.strokeStyle = border;
  c.lineWidth = width;
  c.stroke();
}

function drawLeaf(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  a: number,
  scale = 1,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(scale, scale);
  drawShape(c, "M0 0Q7-23 41-20Q33 6 0 0Z", "#47913d", leafColor);
  shape(c, "M3-3Q12-20 37-18Q21-13 3-3Z", "#a5dc40");
  line(c, "M3-2Q15-11 29-14M18-9L20-14", "#dcf779", 2.4);
  c.restore();
}

function drawVine(c: CanvasRenderingContext2D, d: string) {
  line(c, d, leafColor, 6.5);
  line(c, d, "#a1c437", 2.9);
}

const mirtilo = icon((c) => {
  drawLeaf(c, 49, 35, -2.15, 0.92);
  drawLeaf(c, 45, 37, -0.12, 1.1);
  for (const [x, y, a] of [
    [30, 49, -0.2],
    [68, 48, 0.7],
    [49, 70, 0.14],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    fruit(c, 0, 0, 22, 21, 0, "#394399", "#302442");
    oval(c, -3, -4, 17.7, 15, 0, "#5279dd");
    oval(c, -4, -7, 14, 10, -0.25, "#779ffc");
    drawShape(
      c,
      "M0-13L4-8L11-8L8-2L11 4L4 3L0 8L-4 3L-11 4L-8-2L-11-8L-4-8Z",
      "#34459f",
      "#a7d6ff",
      2,
    );
    oval(c, 0, -2, 4.8, 3.8, 0, "#262148");
    line(c, "M-16 1L-15-5", "#d5f6ff", 3.7);
    c.restore();
  }
});

const uva = icon((c) => {
  drawVine(c, "M45 33Q55 13 76 17C92 19 86 34 77 28Q74 25 78 23");
  drawShape(c, "M40 38Q40 21 59 7L65 12Q47 25 48 39Z", "#ae7132");
  for (const [x, y] of [
    [42, 81],
    [34, 63],
    [56, 67],
    [72, 52],
    [23, 45],
    [77, 39],
    [57, 33],
    [49, 52],
    [36, 34],
  ]) {
    fruit(c, x, y, 12.3, 11.9, 0, "#6c288f", "#4c223e", 2.8);
    oval(c, x - 1.6, y - 2.6, 9.3, 8, -0.3, "#b455df");
    oval(c, x - 4, y - 5.5, 4.4, 2.5, -0.56, "#ffbafa");
  }
  drawShape(
    c,
    "M46 25Q43 12 23 8L25 15L8 14L14 26L9 33L25 34L25 41Q41 37 46 25Z",
    "#88c833",
    leafColor,
  );
  shape(c, "M14 30L25 26L42 25Q39 32 28 37L28 31Z", "#469639");
  line(c, "M43 25L19 20M34 24L29 18M34 24L25 28", "#e9ff78", 2.7);
});

const pitaya = icon((c) => {
  drawShape(
    c,
    "M35 35Q24 24 24 12L45 22Q50 10 62 7L59 26L82 16Q81 34 63 42Z",
    "#85c536",
    leafColor,
  );
  shape(c, "M33 22L46 26L56 14L54 31L77 22L62 38L38 34Z", "#d3ed47");
  const shell =
    "M21 45Q29 21 50 23Q80 21 81 55C84 79 66 94 43 92C20 90 11 67 21 45Z";
  shape(c, shell, "#fa2871");
  shape(c, "M26 81Q66 87 70 52L69 30C95 61 74 99 38 91Z", "#be2158");
  shape(c, "M20 60Q19 27 51 26Q32 38 31 61Z", "#ff7a90");
  line(c, shell, outline, 3.3);
  for (const [x, y, a] of [
    [25, 54, -0.65],
    [49, 51, 0.17],
    [72, 52, 1.16],
    [31, 75, -0.91],
    [60, 77, 0.77],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    drawShape(
      c,
      "M0 5Q-13-2-6-22Q-3-13 9-8Q9 1 0 5Z",
      "#ff6381",
      "#952345",
      2.5,
    );
    shape(c, "M-2-2Q-9-8-6-22Q-3-13 7-9Z", "#b3dd32");
    line(c, "M-4-11L-2-7", "#ffff92", 2.3);
    c.restore();
  }
  line(c, "M30 40Q33 35 38 33M31 48L30 50", "#ffefc5", 4);
});

const abacaxi = icon((c) => {
  c.translate(48, 50);
  c.rotate(0.22);
  drawShape(
    c,
    "M-11-8Q-18-21-34-23Q-27-30-15-26L-25-38Q-11-39-6-27L0-43Q8-40 8-28Q16-39 27-38L19-24Q26-28 34-23Q15-18 11-6Z",
    "#418a3b",
    leafColor,
  );
  drawShape(
    c,
    "M-10-8L-20-29L-5-19L0-37L6-19L22-30L11-9Z",
    "#91ce38",
    leafColor,
    2.6,
  );
  line(c, "M0-14L0-25M-8-15L-12-20M9-14L14-20", "#ebff7b", 2.7);
  const shell =
    "M-27 10Q-24-16 0-16Q26-16 28 13C32 35 19 43 0 43Q-32 43-27 10Z";
  shape(c, shell, "#ee7a11");
  c.save();
  c.clip(path(shell));
  oval(c, -5, 5, 28, 32, 0, "#ffb517");
  oval(c, -10, 5, 16, 24, 0, "#ffdc35");
  c.translate(0, -7.5);
  for (let i = 0; i < 5; i++) {
    line(c, "M-36-28L36 24M-36 24L36-28", "#ca6318", 2.35);
    c.translate(0, 15);
  }
  c.restore();
  for (const [x, y] of [
    [0, -3],
    [-11, 4],
    [10, 4],
    [0, 12],
    [-11, 19],
    [10, 19],
    [0, 27],
  ]) {
    oval(c, x - 1, y, 3.6, 2.4, -0.27, "#fff699");
  }
  line(c, shell, outline, 3.4);
});

function drawBerry(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  a: number,
  scale: number,
  dark: boolean,
) {
  const [border, shadow, color, light] = dark
    ? ["#2b1937", "#402059", "#7857ac", "#d8caff"]
    : ["#6a1933", "#b90d40", "#fa3656", "#ffb396"];
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(scale, scale);
  if (dark) c.scale(0.9, 1.22);
  for (const [dx, dy] of [
    [0, 18],
    [-8, 8],
    [8, 8],
    [-14, -5],
    [14, -5],
    [-8, -15],
    [8, -15],
    [0, -4],
  ]) {
    fruit(c, dx, dy, 9.6, 9, 0, shadow, border, 2.4);
    oval(c, dx - 1.3, dy - 1.8, 7, 5.9, -0.2, color);
    oval(c, dx - 3, dy - 4, 3.1, 2, -0.47, light);
  }
  if (!dark) {
    fruit(c, 0, -16, 9.4, 5.5, 0, "#941635", "#ff7380", 2.8);
  }
  c.restore();
}

const framboesa = icon((c) => {
  drawLeaf(c, 49, 29, -2.26, 0.88);
  drawLeaf(c, 47, 33, -0.09);
  drawBerry(c, 34, 48, 0.27, 1.02, false);
  drawBerry(c, 65, 63, -0.38, 1.06, false);
});

const amora = icon((c) => {
  drawVine(c, "M34 37Q41 21 62 9M49 17Q66 23 71 42");
  drawLeaf(c, 52, 23, -2.44, 0.92);
  drawLeaf(c, 55, 23, 0.38, 0.81);
  drawBerry(c, 67, 50, -0.4, 0.95, true);
  drawBerry(c, 35, 57, 0.31, 1.08, true);
  drawShape(
    c,
    "M20 29L33 31L42 21L44 30L57 31L45 37L41 45L35 36L27 39Z",
    "#93cb3a",
    leafColor,
    2.6,
  );
});

// Vagem bioluminescente com casca em espiral e folhas de duas cores.
const mutante = icon((c) => {
  const pod = c.createRadialGradient(39, 32, 2, 52, 45, 38);
  pod.addColorStop(0, "#ffffca");
  pod.addColorStop(0.25, "#c5ff55");
  pod.addColorStop(0.55, "#37e392");
  pod.addColorStop(0.84, "#058d86");
  pod.addColorStop(1, "#164463");
  drawShape(
    c,
    "M50 91Q10 92 7 48Q33 50 47 72Q61 45 95 46Q84 89 50 91Z",
    "#17885e",
    "#183f44",
  );
  shape(
    c,
    "M12 53Q33 56 45 83L24 65L31 75Z M57 83Q69 55 90 51L71 73L74 64Z",
    "#aff454",
  );
  drawShape(
    c,
    "M50 79C6 74 22 26 55 8C49 30 84 25 79 56Q75 78 50 79Z",
    pod,
    "#123744",
    4,
  );
  drawShape(
    c,
    "M53 9C23 36 84 31 68 70Q82 52 74 40Q68 32 61 28Q53 21 53 9Z",
    "#ffb633",
    "#884923",
    2,
  );
  drawShape(
    c,
    "M27 35C16 74 72 42 64 76Q48 90 32 71Q16 57 27 35Z",
    "#ffb133",
    "#783b27",
    2.4,
  );
  line(c, "M27 51C35 64 59 52 62 69M55 25Q75 39 73 48", "#fff29a", 3);
  oval(c, 38, 36, 5, 10, 0.54, "#ffffdedb");
  for (const [x, y, r] of [
    [47, 47, 3],
    [53, 39, 2],
    [39, 68, 2],
    [56, 70, 3],
  ])
    oval(c, x, y, r, r, 0, "#fffbd7");
  for (const [x, y] of [
    [16, 22],
    [84, 16],
    [87, 76],
  ]) {
    c.save();
    c.translate(x, y);
    drawShape(
      c,
      "M0-9L3-2L8 0L2 3L0 9L-2 2L-8 0L-2-2Z",
      "#fff77b",
      "#af6422",
      1.6,
    );
    c.restore();
  }
});

const melao = icon((c) => {
  drawVine(c, "M35 36Q40 12 57 12C76 12 67 28 59 21");
  drawShape(
    c,
    "M38 42Q10 45 8 21L22 24L28 9Q43 16 38 42Z",
    "#70bf3e",
    leafColor,
  );
  line(c, "M30 19L35 35L19 29", "#cfff6e", 3.2);
  const shell = "M11 63C7 16 79 8 90 48C104 94 22 111 11 63Z";
  shape(c, shell, "#ffc526");
  shape(
    c,
    "M15 64Q38 88 72 57Q84 46 78 32C110 56 77 95 39 88Q20 85 15 64Z",
    "#ee9317",
  );
  shape(c, "M15 57Q18 26 54 28Q72 27 75 39Q40 30 15 57Z", "#ffe653");
  line(
    c,
    "M21 44Q14 69 44 83M33 34Q19 68 57 83M46 30Q34 64 68 79M59 29Q52 57 79 71M72 33Q70 49 86 58",
    "#fff188",
    3,
  );
  line(c, shell, outline, 3.4);
  line(c, "M25 46Q30 38 41 35M21 55L21 57", "#fffbd1", 4.2);
  oval(c, 76, 72, 3.4, 2, -0.7, "#a15220");
});

const maracuja = icon((c) => {
  drawShape(
    c,
    "M39 29L30 13L49 17L63 7L65 18L88 15Q78 35 54 37Z",
    "#7ec738",
    leafColor,
  );
  line(c, "M46 28L75 21M54 25L59 17", "#dfff7d", 3.1);
  fruit(c, 37, 53, 28.5, 32, 0.15, "#d3850a");
  oval(c, 34, 48, 24, 25, 0, "#ffcd16");
  oval(c, 28, 42, 12, 16, 0.45, "#ffe95a");
  line(c, "M19 45Q21 37 29 33", "#ffffca", 4.2);
  line(c, "M21 62L22 63M37 36L38 37M33 54L34 55M44 29L45 30", "#ec9815", 3);
  fruit(c, 63, 66, 30, 25, -0.48, "#ffbf18");
  fruit(c, 65, 62, 28.5, 23.5, -0.48, "#ffefc6", "#99540d", 2.3);
  oval(c, 65, 62, 23.5, 18.8, -0.48, "#f8860b");
  for (const [x, y, a] of [
    [51, 60, 0.7],
    [60, 53, 0.8],
    [72, 50, 1.2],
    [81, 57, 0.2],
    [69, 61, 0.8],
    [52, 71, 0.1],
    [60, 64, -0.4],
    [64, 75, 1.4],
    [76, 69, 0.8],
  ]) {
    oval(c, x, y, 5.1, 6.2, a, "#ffdb24");
    oval(c, x, y, 2.3, 3.4, a, "#4e281c");
    oval(c, x - 1, y - 1, 0.9, 1, a, "#fff7bb");
  }
});

const acerola = icon((c) => {
  drawLeaf(c, 49, 26, -2.39, 0.92);
  drawLeaf(c, 49, 28, 0.14, 0.93);
  drawVine(c, "M28 45Q31 35 52 22Q68 31 70 43M53 22L53 62M51 24L56 10");
  for (const [x, y, a] of [
    [69, 48, -0.14],
    [31, 53, 0.17],
    [55, 72, -0.15],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const shell =
      "M0-14C-17-25-32-2-17 11Q-12 16-7 15Q0 22 9 15C28 17 28-23 0-14Z";
    shape(c, shell, "#f52826");
    shape(
      c,
      "M-20 4Q-14 14-9 7Q5 13 11 0L16-12Q29 13 9 15Q1 21-7 15Q-17 15-20 4Z",
      "#c4112b",
    );
    oval(c, 0, 1, 10, 14, -0.04, "#ff5932");
    line(c, "M-7 15Q-12 10-10 4M9 15Q13 10 12 1M-5-12L5-12", "#b51822", 2.4);
    line(c, "M-16-3L-13-8M-4-4L0-6", "#ffdaa1", 3.8);
    line(c, shell, outline, 3);
    c.restore();
  }
});

const goiaba = icon((c) => {
  drawLeaf(c, 43, 26, 0.29, 1.05);
  drawVine(c, "M43 30L32 10");
  const shell =
    "M13 46Q26 30 29 24Q35 15 47 20C63 24 73 69 45 80C21 91 0 69 13 46Z";
  shape(c, shell, "#7ab230");
  shape(c, "M15 45Q27 30 32 23C43 13 60 32 42 56Q18 81 11 60Z", "#b7da35");
  line(c, "M19 50L26 41M31 34L33 32", "#f9ff99", 4);
  line(c, shell, outline, 3.3);
  fruit(c, 62, 63, 28, 32, 0.68, "#88b633");
  oval(c, 64, 61, 25.7, 29, 0.68, "#fff6ad");
  oval(c, 64, 61, 21.5, 25.5, 0.68, "#f63e61");
  oval(c, 63, 61, 14.5, 18.5, 0.68, "#ff8174");
  line(c, "M47 61Q48 51 61 44", "#ffb591", 3.4);
  for (const [x, y] of [
    [55, 60],
    [63, 52],
    [72, 51],
    [65, 61],
    [74, 60],
    [68, 70],
    [58, 71],
  ]) {
    oval(c, x, y, 2.1, 3.1, 0.57, "#c43c45");
    oval(c, x - 0.4, y - 0.8, 1.8, 2.7, 0.57, "#ffe08e");
  }
});

const kiwi = icon((c) => {
  drawLeaf(c, 44, 25, 0.2, 0.86);
  fruit(c, 36, 43, 24, 33, 0.61, "#8d5026");
  oval(c, 34, 40, 20, 30, 0.61, "#bf7732");
  oval(c, 29, 34, 10, 20, 0.61, "#e8a64a");
  line(
    c,
    "M17 48L22 40M25 34L28 31M34 24L37 21M37 35L40 32M25 61L26 57M45 23L48 21",
    "#ffe492",
    2.8,
  );
  line(
    c,
    "M16 57L19 53M30 47L32 44M40 28L43 25M24 69L27 65M51 29L54 28",
    "#8d4c22",
    2.6,
  );
  fruit(c, 60, 62, 31, 30, -0.4, "#a55b24");
  fruit(c, 63, 60, 28.5, 27, -0.4, "#88c32e", "#784321", 2.5);
  oval(c, 63, 60, 24.5, 23, -0.4, "#b4df36");
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7;
    const x = Math.cos(a);
    const y = Math.sin(a);
    oval(c, 63 + 14 * x, 60 + 13 * y, 10, 2.4, a, "#e7f776");
    oval(c, 63 + 17 * x, 60 + 16 * y, 3.3, 1.7, a, "#362818");
  }
  oval(c, 63, 60, 10.7, 9.2, -0.4, "#fffbb9");
  line(c, "M41 51Q44 44 53 40", "#fffeba", 3.5);
});

const aboboraGigante = icon((c) => {
  drawShape(
    c,
    "M48 38Q22 38 12 17L26 19L28 8Q44 12 48 38ZM50 34Q62 9 86 12L81 21L92 26L68 42Z",
    "#70b237",
    leafColor,
  );
  line(c, "M27 24L44 32L35 19M56 32L74 20M63 27L78 26", "#e1fa68", 3);
  drawShape(
    c,
    "M40 34Q50 29 45 15Q48 6 60 8L62 15Q52 15 57 30L64 38Z",
    "#a7832e",
  );
  line(c, "M49 26Q48 14 55 12", "#ffeb77", 3.3);
  drawShape(c, "M45 32C6 13-8 83 29 83L70 84C108 84 96 13 55 32Z", "#ec5b0f");
  drawShape(
    c,
    "M50 32C14 2 1 100 44 88L56 88C100 101 85 3 50 32Z",
    "#ff8712",
    "#82341a",
    3,
  );
  shape(
    c,
    "M21 61Q37 88 50 62Q71 83 79 57Q80 91 58 87L40 86Q24 91 21 61Z",
    "#cf4214",
  );
  const gomo = "M49 32C28 32 23 93 50 93C78 93 70 32 49 32Z";
  shape(c, gomo, "#ffbc19");
  shape(c, "M35 67Q52 91 64 52C72 99 38 106 35 67Z", "#fc7010");
  line(c, gomo, "#873116", 3);
  line(
    c,
    "M14 50Q15 44 19 41M25 50Q28 39 36 35M40 58Q41 43 48 41M41 67L42 69",
    "#fff39a",
    4.5,
  );
  drawVine(c, "M59 29Q75 18 84 26C93 37 72 44 73 34Q74 30 78 31");
});

const lichia = icon((c) => {
  drawLeaf(c, 52, 26, -2.42, 0.95);
  drawVine(c, "M28 42L56 12M46 23L67 32");
  for (const [x, y] of [
    [66, 44],
    [31, 55],
  ]) {
    fruit(c, x, y, 22.5, 24, 0, "#bb2141");
    oval(c, x - 2, y - 3, 19.7, 20, 0, "#f35665");
    for (let i = 0; i < 12; i++) {
      const r = i < 5 ? 7 : 15;
      const px = x - 2 + r * Math.cos(i * 2.5);
      const py = y - 3 + r * Math.sin(i * 2.5);
      oval(c, px, py, 3.8, 3.8, 0, "#d92b51");
      oval(c, px - 0.5, py - 1.8, 3.7, 3, 0, "#ffac8f");
    }
  }
  fruit(c, 63, 70, 27, 22, -0.25, "#a72c4b");
  fruit(c, 63, 63, 23, 21, -0.42, "#f7d2be");
  oval(c, 60, 61, 18, 17, -0.42, "#fffce7");
  oval(c, 65, 62, 9.5, 14, 0.56, "#552327");
  oval(c, 64, 59, 6, 10, 0.56, "#843624");
  oval(c, 62, 57, 2.7, 4.5, 0.56, "#ffc788");
  drawShape(
    c,
    "M36 69L49 77L55 73L67 79L74 72L81 75L90 65Q93 86 67 92Q40 96 36 69Z",
    "#fd6370",
  );
  line(c, "M45 79L50 84M56 80L63 84M73 82L78 79", "#ffb484", 3.2);
});

const carambola = icon((c) => {
  drawVine(c, "M50 18L55 9");
  drawShape(c, "M16 77Q-4 38 39 16L53 14L70 21Q75 61 37 81Z", "#9ab131");
  drawShape(
    c,
    "M16 76Q12 40 52 15L60 22Q31 41 29 73Z",
    "#ffe23a",
    "#99711e",
    2.6,
  );
  line(c, "M19 54Q26 34 44 23", "#fff896", 4);
  const star =
    "M52 33Q55 19 61 32L69 46L88 47Q98 48 88 56L73 67L80 85Q82 94 73 89L56 78L39 89Q30 94 33 83L38 67L23 56Q14 48 26 47L45 46Z";
  shape(c, star, "#f49114");
  c.save();
  c.clip(path(star));
  c.translate(0, -5);
  shape(c, star, "#ffcf1b");
  c.restore();
  line(c, star, outline, 3.3);
  shape(
    c,
    "M56 57L56 31L65 48ZM57 58L87 50L69 62ZM57 59L75 83L57 72ZM55 59L38 83L42 66ZM54 57L26 51L44 50Z",
    "#fff795",
  );
  oval(c, 52, 60, 2.5, 4.4, -0.45, "#a66221");
  oval(c, 61, 60, 2.5, 4.4, 0.45, "#a66221");
});

export const fruitPlants = {
  mirtilo,
  uva,
  pitaya,
  abacaxi,
  framboesa,
  mutante,
  amora,
  melao,
  maracuja,
  acerola,
  goiaba,
  kiwi,
  "abobora-gigante": aboboraGigante,
  lichia,
  carambola,
};
