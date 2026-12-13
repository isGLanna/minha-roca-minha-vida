import type { Painter } from "../canvas.ts";
import { line, oval, shape } from "./shapes.ts";

function leaves(c: CanvasRenderingContext2D) {
  shape(c, "M48 49Q47 19 8 13Q10 38 48 49Q85 41 93 8Q55 6 48 49Z", "#306335");
  shape(c, "M49 43Q38 12 10 15L47 43M51 43L91 10Q61 7 51 43Z", "#7aba3c");
  line(c, "M49 51Q42 26 55 11", "#6b451e", 5);
}

function pineapple(c: CanvasRenderingContext2D) {
  shape(
    c,
    "M45 48L11 23Q31 21 39 32L25 8Q47 17 49 27L54 7Q63 13 60 27Q75 10 86 12L67 34 87 29 57 50Z",
    "#336132",
  );
  shape(
    c,
    "M44 42L20 26 46 36 34 16 53 35 55 11 60 34 77 18 61 43Z",
    "#91c742",
  );
  oval(c, 50, 63, 29, 32, 0, "#a45013");
  oval(c, 48, 61, 26, 29, 0, "#fba722");
  oval(c, 44, 56, 19, 23, 0, "#ffcf32");
  c.save();
  c.beginPath();
  c.ellipse(47, 61, 25, 29, 0, 0, 2 * Math.PI);
  c.clip();
  for (let i = -2; i <= 2; i++) {
    c.save();
    c.translate(44, 56 + i * 15);
    line(c, "M-33-23L33 23M-33 23L33-23", "#df831e", 2);
    c.restore();
  }
  c.restore();
  for (const [x, y] of [
    [49, 44],
    [37, 51],
    [50, 58],
    [37, 66],
    [60, 66],
    [49, 74],
  ]) {
    oval(c, x, y, 3.5, 2, -0.35, "#fff18d");
  }
}

function bramble(c: CanvasRenderingContext2D, dark: boolean) {
  leaves(c);
  const [base, skin, shine] = dark
    ? ["#301742", "#694391", "#c69cea"]
    : ["#9d163b", "#f02c53", "#ff9e99"];
  for (const [cx, cy, r] of [
    [65, 43, 0.85],
    [34, 46, 1],
    [60, 66, 1.1],
  ]) {
    c.save();
    c.translate(cx, cy);
    c.scale(r, dark ? r * 1.2 : r);
    for (const [x, y] of [
      [0, 13],
      [-7, 5],
      [8, 5],
      [-13, -6],
      [1, -6],
      [14, -6],
      [-7, -15],
      [7, -15],
    ]) {
      oval(c, x, y, 9, 9, 0, base);
      oval(c, x - 1, y - 2, 7.2, 6.4, 0, skin);
      oval(c, x - 3, y - 4, 3, 2, -0.37, shine);
    }
    if (!dark) oval(c, 0, -14, 7, 4, 0, "#891436");
    c.restore();
  }
}

function melon(c: CanvasRenderingContext2D) {
  shape(c, "M15 48L5 26 24 29 30 11 54 39Z", "#37763b");
  line(c, "M37 36Q49 8 65 16C76 22 59 31 61 20", "#568139", 4);
  oval(c, 51, 58, 40, 33, -0.2, "#896122");
  oval(c, 50, 56, 38, 31, -0.2, "#e4a425");
  oval(c, 46, 51, 34, 26, -0.2, "#ffda53");
  line(
    c,
    "M20 48Q18 67 43 79M31 36Q22 62 52 81M45 31Q36 57 61 79M58 30Q56 55 73 71M70 34Q68 51 81 61",
    "#ffed89",
    3,
  );
  oval(c, 33, 42, 10, 4, -0.6, "#fff6aa");
}

function passionFruit(c: CanvasRenderingContext2D) {
  shape(c, "M46 47L19 16 39 21 48 7 58 23 85 16 68 39Z", "#4a8a38");
  line(c, "M41 32Q57 15 83 19", "#356335", 3);
  oval(c, 39, 55, 29, 33, 0.1, "#b76b0e");
  oval(c, 37, 52, 26, 29, 0.1, "#ffcb22");
  oval(c, 27, 41, 6, 11, 0.65, "#fff488");
  oval(c, 36, 36, 3, 5, 0.48, "#fffbc7");
  oval(c, 23, 59, 1.4, 1.5, 0, "#e99414");
  oval(c, 31, 55, 1.3, 1.5, 0, "#e99414");
  oval(c, 64, 66, 29, 26, -0.5, "#b76b0e");
  oval(c, 64, 64, 26, 23, -0.5, "#fff4ca");
  oval(c, 65, 64, 21, 18, -0.5, "#ffb719");
  for (const [x, y] of [
    [54, 56],
    [62, 59],
    [72, 53],
    [60, 72],
    [68, 68],
    [78, 65],
    [74, 74],
    [52, 65],
  ]) {
    oval(c, x, y, 4, 5, 0.7, "#ffe062");
    oval(c, x, y, 2.1, 3.3, 0.7, "#5c381d");
  }
}

function acerola(c: CanvasRenderingContext2D) {
  leaves(c);
  line(c, "M52 26Q63 27 74 42M49 29L27 47M50 32L53 60", "#60391a", 4);
  for (const [x, y] of [
    [68, 52],
    [31, 56],
    [53, 74],
  ]) {
    oval(c, x, y, 24, 19, 0, "#a31426");
    oval(c, x - 10, y - 3, 12, 15, -0.2, "#ec3032");
    oval(c, x + 10, y - 4, 11, 14, 0.2, "#ce1626");
    oval(c, x, y, 11, 16, 0.13, "#fb5233");
    oval(c, x - 6, y - 8, 6, 3, -0.4, "#ffb481");
    oval(c, x + 1, y - 14, 6, 2.4, -0.2, "#a61629");
  }
}

function guava(c: CanvasRenderingContext2D) {
  leaves(c);
  shape(c, "M33 25Q64 8 65 60Q63 88 29 84Q-2 76 17 48Z", "#4a7b36");
  oval(c, 35, 55, 22, 28, 0.4, "#9fc936");
  oval(c, 30, 44, 6, 10, 0.55, "#d1e761");
  oval(c, 62, 63, 30, 33, 0.62, "#4d822d");
  oval(c, 61, 61, 26, 30, 0.62, "#f4f3ab");
  oval(c, 61, 61, 22, 26, 0.62, "#f85468");
  oval(c, 60, 62, 14, 18, 0.62, "#ff8d85");
  for (const [x, y] of [
    [54, 54],
    [62, 49],
    [68, 56],
    [57, 61],
    [70, 65],
    [61, 71],
    [51, 70],
  ]) {
    oval(c, x, y, 1.6, 2.3, 0.4, "#ffe593");
  }
}

function kiwi(c: CanvasRenderingContext2D) {
  leaves(c);
  oval(c, 38, 51, 27, 34, 0.46, "#714023");
  oval(c, 36, 50, 23, 31, 0.46, "#ad682e");
  oval(c, 30, 40, 8, 15, 0.54, "#d99949");
  oval(c, 64, 64, 31, 30, 0, "#753f1c");
  oval(c, 64, 63, 28, 27, 0, "#a7d43a");
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7,
      x = Math.cos(a),
      y = Math.sin(a);
    oval(c, 64 + x * 14, 63 + y * 14, 10, 2.4, a, "#d5ea66");
    oval(c, 64 + x * 16, 63 + y * 16, 3.2, 1.7, a, "#352726");
  }
  oval(c, 64, 63, 9, 10, 0, "#fff2af");
}

function lychee(c: CanvasRenderingContext2D) {
  leaves(c);
  for (const [x, y] of [
    [64, 44],
    [31, 53],
  ]) {
    oval(c, x, y, 24, 25, 0, "#af2d45");
    oval(c, x - 1, y - 2, 21, 22, 0, "#eb5861");
    for (let i = 0; i < 12; i++) {
      const r = i < 5 ? 8 : 16;
      oval(
        c,
        x - 2 + r * Math.cos(i * 2.5),
        y - 4 + r * Math.sin(i * 2.5),
        3.8,
        3,
        0.6,
        "#ff9c87",
      );
    }
  }
  oval(c, 59, 72, 28, 22, 0.15, "#a72c4b");
  oval(c, 60, 64, 23, 22, 0, "#f5d2bc");
  oval(c, 57, 60, 18, 17, 0, "#fffce8");
  oval(c, 62, 61, 9, 13, 0.48, "#5d2c26");
  oval(c, 59, 57, 3, 4, 0.45, "#c5937a");
  shape(c, "M33 70L48 80 55 74 68 83 83 72Q69 107 39 86Z", "#fa6577");
}

function starFruit(c: CanvasRenderingContext2D) {
  shape(c, "M18 81Q0 30 54 12L78 22Q80 64 42 83Z", "#a6a324");
  shape(c, "M18 76Q5 37 54 14L61 23Q33 34 18 76Z", "#f4da2c");
  shape(c, "M28 76Q28 35 67 18L75 23 44 76Z", "#fff588");
  line(c, "M55 17L52 9", "#72401b", 5);
  c.save();
  c.translate(23, 22);
  c.scale(0.76, 0.76);
  const star =
    "M50 14Q56 10 65 40L94 45Q99 49 74 65L80 91Q78 96 50 80L23 93Q16 92 27 64L6 45Q6 41 36 40Z";
  shape(c, star, "#fed329");
  line(c, star, "#ab7315", 3);
  shape(
    c,
    "M50 55L50 15 62 42ZM51 55L93 46 71 62ZM51 56L77 89 51 76ZM49 55L24 89 31 65ZM50 55L10 46 38 43Z",
    "#fff58a",
  );
  oval(c, 47, 58, 2, 4, -0.3, "#ad6522");
  oval(c, 55, 58, 2, 4, 0.5, "#ad6522");
  c.restore();
}

export const fruitArt: Record<string, Painter> = {
  abacaxi: pineapple,
  framboesa: (c) => bramble(c, false),
  amora: (c) => bramble(c, true),
  melao: melon,
  maracuja: passionFruit,
  acerola,
  goiaba: guava,
  kiwi,
  lichia: lychee,
  carambola: starFruit,
};
