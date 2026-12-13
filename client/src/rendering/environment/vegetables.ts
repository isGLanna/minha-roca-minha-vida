import { icon } from "../canvas.ts";
import { line, oval, shape } from "./shapes.ts";

const outline = "#55341f";
const leafColor = "#394123";

// As ilustrações partilham a área de 100 × 100 do catálogo.
function drawShape(
  c: CanvasRenderingContext2D,
  d: string,
  color: string,
  border = outline,
  width = 3.2,
) {
  shape(c, d, color);
  line(c, d, border, width);
}

const milho = icon((c) => {
  c.translate(50, 48);
  c.rotate(0.64);
  drawShape(c, "M-4 29L-5 46Q0 49 6 46L5 29Z", "#d1a45a");
  const cob =
    "M-20 16C-23-14-16-44 0-44C15-44 23-14 20 16Q18 33 0 34Q-17 33-20 16Z";
  shape(c, cob, "#eb8b16");
  shape(c, "M-20 9Q-21-41-1-44Q12-42 12-4L10 20L-16 24Z", "#ffcb29");
  shape(c, "M-17-11Q-14-37-2-40Q-9-25-8-12L-10 7L-18 5Z", "#ffe868");
  line(
    c,
    "M-10-39Q-16-20-12 16M-2-44Q-6-19-3 17M6-42Q9-21 7 19M14-33Q18-9 15 14M-14-34Q0-38 14-34M-18-25Q-5-29 17-25M-19-15Q-3-19 19-15M-20-5Q0-9 20-4M-20 6Q2 2 20 7",
    "#c67413",
    2,
  );
  line(
    c,
    "M-9-31L-7-32M-10-22L-7-23M-10-12L-7-13M-10-2L-7-3M0-22L3-23M0-12L3-13",
    "#fff5a0",
    3,
  );
  line(c, cob, outline, 3.3);
  drawShape(
    c,
    "M0 39C-26 39-26 15-36-7Q-8 4 2 23L12 35Z",
    "#75ae30",
    leafColor,
  );
  shape(c, "M-31-2Q-13 6-3 24Q-15 10-25 9Z", "#ccea5b");
  line(c, "M-23 10Q-18 24-5 32", "#47732d", 2.5);
  drawShape(
    c,
    "M-9 37Q-7 17 19 3Q29-3 31-14C38 14 24 42-9 37Z",
    "#91c83a",
    leafColor,
  );
  shape(c, "M-4 35Q23 27 30 1Q29 32-4 35Z", "#478133");
  line(c, "M-2 27Q3 19 16 11", "#dafa72", 3);
});

const cenoura = icon((c) => {
  drawShape(
    c,
    "M53 40Q55 32 48 24Q42 14 51 15C50 5 64 5 64 16Q68 22 61 34Q64 23 72 20Q72 11 82 13Q91 15 85 24Q85 32 74 30L65 38Q81 29 86 35C96 37 92 48 84 47Q77 54 69 46L60 46Z",
    "#72bc36",
    leafColor,
  );
  shape(
    c,
    "M52 19Q52 9 58 12L58 24ZM73 26Q77 14 83 17ZM73 40Q85 34 88 41Z",
    "#c5ee5b",
  );
  line(c, "M60 43L76 24M59 38L56 26M65 43L77 42", "#387236", 3.2);
  const root =
    "M10 86Q17 76 25 55C33 33 42 24 55 29C68 32 80 48 70 60Q61 71 34 80L14 90Q7 93 10 86Z";
  shape(c, root, "#fc8520");
  shape(c, "M11 88Q71 51 64 35Q86 56 58 69L14 90Z", "#df5116");
  shape(c, "M20 74Q38 24 54 31Q42 36 32 61Z", "#ffb62f");
  line(
    c,
    "M30 44L39 48M23 61L29 64M62 66L52 60M39 78L35 74M70 57L66 55",
    "#ae4317",
    2.8,
  );
  line(c, "M41 38Q45 33 51 34M32 54L30 57", "#ffec8a", 4);
  line(c, root, outline, 3.4);
});

function drawBean(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  drawShape(
    c,
    "M-15 1C-14-15 14-15 15 0C16 11 6 13 2 7Q0 4-3 7C-9 13-16 9-15 1Z",
    "#b13437",
    "#542324",
    2.6,
  );
  shape(c, "M-13 4Q5 5 12-4Q16 10 6 8Q1 1-6 7Q-11 9-13 4Z", "#7c2030");
  line(c, "M-10-2Q-7-7 0-6", "#ff9381", 3.3);
  line(c, "M-4 4Q0 1 4 4", "#ffe1ad", 2.5);
  c.restore();
}

const feijao = icon((c) => {
  drawShape(c, "M69 23L80 11Q88 7 90 13L77 29Z", "#89af32", leafColor);
  drawShape(
    c,
    "M9 83Q15 75 16 59Q14 47 26 38Q30 23 45 21Q57 10 75 20Q79 33 66 38L26 71Z",
    "#9bca40",
    leafColor,
  );
  line(c, "M24 52Q38 23 63 22", "#dff77a", 4);
  drawShape(
    c,
    "M9 83Q16 77 22 55Q26 40 44 31Q56 21 75 20C80 40 68 50 57 51Q52 63 41 65Q35 79 9 83Z",
    "#55a342",
    leafColor,
  );
  shape(
    c,
    "M15 79Q22 72 23 58Q32 30 72 22Q66 38 47 48Q36 66 15 79Z",
    "#e3ee88",
  );
  drawBean(c, 58, 33, -0.42, 0.87);
  drawBean(c, 39, 48, -0.91, 0.84);
  drawBean(c, 25, 66, -0.93, 0.67);
  line(c, "M18 79Q38 66 46 51Q65 42 72 29", "#a4d748", 3);
  drawBean(c, 71, 73, -0.45, 1.28);
});

const espinafre = icon((c) => {
  drawShape(
    c,
    "M51 81Q43 70 31 65C10 66 7 50 10 34Q11 16 25 20Q48 26 44 57L56 77Z",
    "#4d9b44",
    leafColor,
  );
  shape(c, "M14 44Q11 16 28 25Q38 29 40 44Q25 22 14 44Z", "#99d942");
  line(c, "M45 70Q26 53 20 34M32 54L21 51M31 52L31 40", "#c5e767", 3.3);
  drawShape(
    c,
    "M45 80Q68 63 57 40C58 27 74 19 84 23Q95 33 88 50Q84 65 65 67L51 86Z",
    "#398446",
    leafColor,
  );
  shape(c, "M62 49Q58 31 81 26Q90 44 70 50Z", "#76bb36");
  line(c, "M51 76Q72 56 80 34M71 52L70 41M67 58L79 53", "#b9e968", 3);
  drawShape(
    c,
    "M45 91L45 59Q27 53 32 37C28 23 40 8 51 9C65 10 73 33 67 41Q68 57 54 60L53 91Z",
    "#80c837",
    leafColor,
  );
  shape(c, "M50 57L51 13Q70 30 63 43Q62 55 50 57Z", "#419d40");
  line(c, "M49 82L51 24M50 51L39 41M51 43L61 33M51 34L44 28", "#dbf774", 3.4);
  line(c, "M38 32Q38 23 46 18", "#e7ff95", 4);
  drawShape(
    c,
    "M38 74Q50 78 61 74L60 82Q49 86 39 82Z",
    "#e76643",
    outline,
    2.7,
  );
  line(c, "M43 79L49 80", "#ffba59", 2.6);
});

const amendoim = icon((c) => {
  c.save();
  c.translate(45, 47);
  c.rotate(0.75);
  const shell =
    "M-17-4C-38-52 33-57 18-8Q15 0 20 8C38 57-36 54-18 8Q-14 1-17-4Z";
  shape(c, shell, "#e7a552");
  shape(
    c,
    "M-15-5Q-28-39-3-41C15-40 16-27 8-6Q4 3 10 13Q13 33-3 39Q-26 34-16 9Z",
    "#ffcd74",
  );
  shape(
    c,
    "M11-39Q24-30 15-7Q12-1 17 10Q26 35-3 40C17 33 15 13 9 3Q5-4 11-19Z",
    "#c47939",
  );
  line(
    c,
    "M-15-30Q0-35 15-29M-17-18Q0-23 17-17M-13-7Q0-12 13-6M-12 4Q1-1 14 5M-17 16Q-2 10 19 17M-17 27Q0 22 17 28M-10-37Q-15-25-7-4Q-4 2-10 14Q-14 26-8 34M1-38Q-3-26 1-4L1 36M11-34L8-5Q7 3 11 14Q14 25 10 31",
    "#cc8239",
    2.2,
  );
  line(c, "M-13-26Q-12-33-6-35M-13 22L-12 16", "#fff2a5", 4.2);
  line(c, shell, outline, 3.3);
  c.restore();
  drawShape(c, "M68 61Q76 50 89 55C93 72 82 78 72 76Z", "#dc8244");
  line(c, "M76 62L83 58", "#ffd88c", 3.5);
  drawShape(c, "M51 84C54 68 73 58 81 73C88 87 67 96 51 84Z", "#ba5031");
  shape(c, "M54 83Q78 83 79 71Q89 90 54 83Z", "#933224");
  line(c, "M59 78Q69 71 75 73", "#ffb077", 3.5);
});

function drawGrain(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  drawShape(c, "M0 11Q-11-1 0-11Q11-2 0 11Z", "#f7b52f", "#82481f", 2.2);
  shape(c, "M-1 7Q-7-2 0-9Q4-4-1 7Z", "#fff096");
  c.restore();
}

const arroz = icon((c) => {
  drawShape(
    c,
    "M24 87Q13 49 11 26Q29 39 31 79Q42 64 69 65Q44 83 24 87Z",
    "#83bb32",
    leafColor,
  );
  line(c, "M19 44L25 66M37 77L49 72", "#e9f678", 2.8);
  const haste =
    "M26 89Q33 28 60 17Q81 8 87 34M34 61Q54 31 74 46M30 73Q49 55 81 62";
  line(c, haste, "#694421", 6.5);
  line(c, haste, "#e5ac39", 3);
  for (const [x, y, a] of [
    [36, 30, -0.14],
    [49, 20, 0.53],
    [65, 14, 1.35],
    [80, 18, 2.15],
    [86, 33, 2.96],
    [52, 34, 0.82],
    [67, 31, 1.48],
    [76, 45, 2.64],
    [51, 49, 0.93],
    [65, 48, 2.72],
    [55, 63, 2.98],
    [68, 68, 2.73],
    [81, 68, 2.54],
  ])
    drawGrain(c, x, y, a);
  drawShape(c, "M25 84Q49 55 77 87Q47 75 25 84Z", "#afd13f", leafColor);
});

const morango = icon((c) => {
  const drawBerry =
    "M50 29C76 16 95 37 81 64Q69 87 46 91Q33 93 20 60C10 37 23 19 50 29Z";
  shape(c, drawBerry, "#f4373a");
  shape(
    c,
    "M28 76Q52 92 73 52Q78 41 75 31C96 51 71 87 46 91Q37 92 28 76Z",
    "#bc1835",
  );
  shape(c, "M22 58Q10 31 41 30L52 36Q30 41 22 58Z", "#ff7254");
  shape(
    c,
    "M22 44Q30 28 42 32L63 28Q75 29 79 42L61 40L52 51L43 41Z",
    "#be2031",
  );
  line(c, drawBerry, "#5b251f", 3.3);
  for (const [x, y, a] of [
    [27, 53, -0.4],
    [40, 49, 0],
    [57, 52, 0.2],
    [73, 46, 0.2],
    [35, 64, -0.34],
    [49, 61, 0],
    [65, 64, 0.48],
    [46, 77, -0.2],
    [57, 73, 0.23],
  ]) {
    oval(c, x + 0.5, y + 1, 2.6, 4, a, "#b71e2b");
    oval(c, x, y, 1.95, 3.3, a, "#ffea88");
  }
  line(c, "M25 43Q26 39 30 37", "#ffe3b4", 4.2);
  drawShape(c, "M47 27Q46 13 56 9L62 14Q52 17 54 28Z", "#84ad33", leafColor);
  drawShape(
    c,
    "M51 26Q65 12 76 21L63 27Q76 26 81 38Q65 38 57 34L51 46Q44 42 42 34Q32 38 19 34Q25 25 37 25L28 17Q43 14 51 26Z",
    "#91c93a",
    leafColor,
  );
  shape(c, "M27 33L49 27Q58 27 73 34L55 32L51 41L45 31Z", "#43913d");
  line(c, "M38 21L45 25M56 25L63 21", "#e0f86c", 3);
});

const abobora = icon((c) => {
  drawShape(
    c,
    "M44 32C8 18-4 71 25 81Q34 83 50 81Q80 91 90 64C98 38 73 19 54 33Z",
    "#eb6412",
  );
  shape(c, "M13 60Q7 34 32 32L21 46Z", "#ffad1d");
  shape(c, "M72 77Q85 65 88 48Q94 73 72 77Z", "#b33815");
  drawShape(
    c,
    "M47 34C19 11 2 87 38 85Q44 85 50 82C94 103 85 6 51 34Z",
    "#ff9316",
    "#7d3515",
    2.8,
  );
  shape(
    c,
    "M24 66Q31 78 40 74L54 66Q75 75 78 48C84 90 63 85 49 80Q27 89 24 66Z",
    "#e35111",
  );
  drawShape(
    c,
    "M46 37C26 42 31 90 50 89C71 89 70 40 55 37Z",
    "#ffaf1a",
    "#873b16",
    2.8,
  );
  shape(c, "M37 65Q53 85 61 52Q66 85 50 87Q41 87 37 65Z", "#f17311");
  line(c, "M29 50Q31 43 36 40M41 59Q41 48 48 46", "#ffeb75", 4.5);
  oval(c, 42, 66, 2.1, 2.5, -0.3, "#ffe96b");
  drawShape(
    c,
    "M38 35Q48 28 42 14L54 11Q60 26 54 31L65 37L54 36L49 42L44 36L35 39Z",
    "#739634",
    leafColor,
  );
  line(c, "M48 17L50 27", "#c7df54", 3);
  const drawVine = "M55 27Q68 17 77 22C90 28 87 12 77 14Q72 15 75 19";
  line(c, drawVine, leafColor, 5);
  line(c, drawVine, "#94c238", 2.4);
});

const melancia = icon((c) => {
  drawShape(
    c,
    "M9 51L52 14L91 56Q80 91 47 87Q18 84 9 51Z",
    "#509739",
    leafColor,
  );
  shape(
    c,
    "M14 57Q18 64 26 63L32 77Q23 73 14 57M38 68L41 84L50 85L49 69M62 67L58 85L68 81L72 64M83 59L79 72L89 57",
    "#235e34",
  );
  drawShape(
    c,
    "M9 51L52 14L91 56Q75 81 43 76Q19 73 9 51Z",
    "#dffa8a",
    leafColor,
  );
  drawShape(
    c,
    "M13 48L52 14L87 52Q72 73 44 69Q22 66 13 48Z",
    "#ff4f47",
    "#712e24",
    2.5,
  );
  shape(c, "M56 20L85 52Q70 71 43 67Q69 60 56 20Z", "#db223b");
  line(c, "M24 47L48 26M25 54L29 57", "#ffa689", 4);
  for (const [x, y, a] of [
    [36, 49, 0.56],
    [51, 41, 0],
    [65, 48, -0.5],
    [46, 60, 0.24],
    [61, 59, -0.28],
    [76, 53, -0.8],
  ]) {
    oval(c, x, y, 2.4, 4, a, "#542023");
    oval(c, x - 0.7, y - 1, 0.8, 1.2, a, "#ffd48c");
  }
});

function flowerStem(c: CanvasRenderingContext2D) {
  line(c, "M49 91Q56 71 49 38", "#264923", 8);
  line(c, "M49 89Q54 72 49 38", "#91cc30", 4);
  shape(
    c,
    "M51 91Q14 84 11 55Q39 54 51 81Q64 55 90 57Q82 88 51 91Z",
    "#28602e",
  );
  shape(
    c,
    "M46 85Q25 78 16 59Q36 62 46 85M55 85Q69 61 85 61Q75 81 55 85",
    "#80bf30",
  );
  line(c, "M26 66L45 83M77 67L58 83", "#cef264", 2);
}
const girassol = icon((c) => {
  flowerStem(c);
  c.translate(50, 37);
  for (let i = 0; i < 16; i++) {
    c.rotate(Math.PI / 8);
    shape(c, "M-6-16Q-10-28 0-36Q10-29 6-15Z", "#a75013");
    shape(c, "M-5-16Q-8-27 0-33Q7-26 5-16Z", i % 2 ? "#ffbb09" : "#ffe13a");
    line(c, "M0-29L-2-22", "#fff389", 2);
  }
  oval(c, 0, 0, 21, 21, 0, "#803715");
  oval(c, 0, -1, 17, 17, 0, "#4e2819");
  for (let i = 0; i < 43; i++) {
    const r = 2.35 * Math.sqrt(i);
    oval(
      c,
      r * Math.cos(i * 2.4),
      r * Math.sin(i * 2.4),
      1.5,
      1.5,
      0,
      i % 3 ? "#ba6127" : "#f49f36",
    );
  }
});
const calla = icon((c) => {
  flowerStem(c);
  const petal =
    "M49 67C48 40 6 38 24 15Q40 0 67 14L84 7Q79 25 68 35Q58 45 57 65Z";
  shape(c, petal, "#fffdf5");
  line(c, petal, "#506250", 3);
  shape(c, "M29 19Q46 7 68 20Q54 35 53 56Q44 38 29 33Q20 25 29 19Z", "#c5d4dc");
  line(c, "M51 45L43 21", "#da8217", 9);
  line(c, "M49 41L42 21", "#ffdc38", 5);
  shape(c, "M28 34Q58 43 79 14Q70 31 62 40L55 62L50 62Q46 46 28 34", "#fcffff");
  line(c, "M29 34Q54 41 74 21", "#a1bdc1", 2);
});
const tulipa = icon((c) => {
  line(c, "M46 92C59 77 50 58 49 43", leafColor, 5);
  line(c, "M46 92C59 77 50 58 49 43", "#78ad50", 2.6);
  drawShape(
    c,
    "M47 92C28 85 30 59 17 43C40 54 38 75 47 92Z",
    "#67a95c",
    leafColor,
    1.8,
  );
  shape(c, "M20 47Q36 60 39 78Q30 56 20 47Z", "#bfdc75");
  drawShape(
    c,
    "M44 92C57 79 56 57 83 45C65 62 75 84 44 92Z",
    "#8fbf57",
    leafColor,
    1.8,
  );
  shape(c, "M48 90Q65 75 71 59Q67 83 48 90Z", "#438c56");
  const ink = "#7a7d8a";
  drawShape(
    c,
    "M32 29C33 20 41 15 45 9C51 13 61 14 65 27L47 46Z",
    "#f5f2e6",
    ink,
    1.5,
  );
  drawShape(
    c,
    "M49 53C23 46 34 28 24 15C40 19 54 30 55 49Z",
    "#fffef7",
    ink,
    1.6,
  );
  shape(c, "M30 23C35 42 39 43 50 45L48 53Q31 48 30 23Z", "#d7e3ec");
  drawShape(
    c,
    "M38 47C52 36 47 22 70 11C65 25 78 43 55 52Q45 55 38 47Z",
    "#fffefa",
    ink,
    1.6,
  );
  shape(c, "M41 48Q60 51 68 24Q71 44 55 51Q48 54 41 48Z", "#dbe4ef");
  shape(c, "M48 45Q60 33 64 21Q61 38 48 45Z", "#f4efe0");
});

export const vegetables = {
  milho,
  cenoura,
  feijao,
  espinafre,
  amendoim,
  arroz,
  morango,
  abobora,
  melancia,
  tulipa,
  girassol,
  "copo-de-leite": calla,
};
