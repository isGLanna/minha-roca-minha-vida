import { icon, type Painter } from "../canvas.ts";
import { line, oval, shape } from "./shapes.ts";

type Brush = CanvasRenderingContext2D;
const ink = "#49341d";

// O pedúnculo marca a origem. A banca amplia os mesmos frutos do pé.
function place(
  c: Brush,
  paint: Painter,
  x: number,
  y: number,
  size: number,
  angle = 0,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  paint(c);
  c.restore();
}

function stem(c: Brush, path: string) {
  line(c, path, "#364922", 6);
  line(c, path, "#829f36", 3);
}

const leaf: Painter = (c) => {
  const blade = "M0 0Q-18-6-4-24L0-32C1-26 23-10 0 0Z";
  shape(c, blade, "#438336");
  shape(c, "M0 0Q-18-6-4-24L0-32Q4-15 0 0", "#86bf43");
  line(c, blade, "#344722", 2);
  line(c, "M0-1L1-21M0-7L-5-13M0-11L6-17", "#c5de66", 1.6);
};

const vineLeaf: Painter = (c) => {
  const blade =
    "M0 0Q-18 7-18-10L-23-18L-10-17L-12-24L-5-23L0-34L8-20L18-22L15-14L23-12Q16 3 0 0Z";
  shape(c, blade, "#48833a");
  shape(c, "M0 0L-23-18L-10-17L-12-24L-5-23L0-34L8-20L18-22Z", "#76aa36");
  line(c, blade, "#354827", 2.4);
  line(c, "M-12-10L0-1L13-11M0-1L0-23", "#bcda61", 2);
};

function flower(
  c: Brush,
  x: number,
  y: number,
  radius: number,
  color: string,
  center: string,
) {
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    oval(
      c,
      x + radius * Math.cos(a),
      y + radius * Math.sin(a),
      radius,
      radius * 0.75,
      a,
      color,
    );
  }
  oval(c, x, y, radius * 0.77, radius * 0.77, 0, center);
  oval(c, x - 1, y - 1, radius * 0.31, radius * 0.31, 0, "#ffd660");
}

const okra: Painter = (c) => {
  const pod = "M-5 0H5L6 8Q14 12 12 23Q10 44-4 79Q-12 42-12 19Q-12 11-5 8Z";
  shape(c, pod, "#478332");
  shape(c, "M-10 17L1 11Q7 27-4 78Z", "#8cc639");
  shape(c, "M-9 16L-3 15L-4 61Z", "#e0ef76");
  line(c, "M6 16Q8 34-3 72M-10 17L-3 13L4 17L9 14", "#37632a", 2.3);
  line(c, "M-2 4L-2 8", "#bbd860", 3);
  line(c, pod, ink, 3.3);
};

const gherkin: Painter = (c) => {
  stem(c, "M0 0Q-3 6 2 15");
  const skin = "M0 10C30 9 31 68 1 69C-31 70-30 11 0 10Z";
  shape(c, skin, "#53943d");
  oval(c, -4, 36, 16, 24, -0.1, "#9ecb3e");
  oval(c, -10, 29, 5, 11, 0.36, "#daeb77");
  line(c, skin, ink, 3.3);
  for (const [x, y, a] of [
    [-17, 20, -1],
    [-22, 34, -1.45],
    [-21, 48, -1.9],
    [-14, 61, -2.5],
    [13, 62, 2.6],
    [21, 49, 1.8],
    [22, 33, 1.3],
    [16, 20, 0.8],
    [-7, 22, -0.5],
    [6, 19, 0.3],
    [0, 32, 0],
    [13, 37, 0.6],
    [-11, 40, -0.8],
    [0, 49, 0],
    [11, 54, 0.7],
    [-7, 57, -0.6],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    shape(c, "M-4 2L0-7L4 2Q0 6-4 2Z", "#476224");
    shape(c, "M-2 1L0-5L1 1Z", "#e4ed79");
    c.restore();
  }
};

const pepper: Painter = (c) => {
  stem(c, "M-6 0Q1 2 0 14");
  const chili = "M-11 23C-15 6 12 5 12 23C12 46-3 70-20 76Q-5 54-11 23Z";
  shape(c, chili, "#aa2430");
  shape(c, "M-10 24Q-10 9 4 14Q14 39-15 70Q-5 53-10 24Z", "#f64220");
  line(c, "M-5 22Q-6 26-5 34M-5 40V42", "#ffb455", 4);
  line(c, chili, "#68221f", 3.2);
  const cap = "M-13 19Q-6 2 7 11L13 17L4 16L1 21L-4 16Z";
  shape(c, cap, "#82b737");
  line(c, cap, "#324824", 2.8);
};

const chayote: Painter = (c) => {
  const skin =
    "M-14 14Q-9-3 7 3Q16 6 18 21C22 34 40 41 34 63Q27 84 0 77C-18 86-43 68-31 44Q-16 25-14 14Z";
  shape(c, skin, "#689d3d");
  shape(
    c,
    "M-13 14Q-6-5 6 6Q6 21 21 45Q33 70 0 71C-19 80-37 63-28 46Z",
    "#aed956",
  );
  shape(c, "M-4 8Q-4 24-15 43Q-19 59-8 69Q-31 62-22 43Z", "#e7f690");
  line(c, "M3 13C2 33 24 41 13 63M-3 35Q-10 54 0 66", "#799d32", 3);
  line(c, "M-23 61Q-18 72-8 70Q-1 67 3 71Q17 73 25 59", "#446c2e", 4);
  line(c, "M-7 11L-10 20M-9 42L-10 49", "#fbf8b0", 3.5);
  line(c, skin, ink, 3.5);
};

const eggplant: Painter = (c) => {
  stem(c, "M-8 0Q2 2 1 15");
  const skin = "M0 12C34 9 33 67 0 71C-34 69-34 12 0 12Z";
  shape(c, skin, "#3f8c36");
  oval(c, -4, 40, 19, 24, 0, "#88c637");
  shape(c, "M-3 22Q-13 45-1 63Q-23 48-12 26Z", "#bbdc52");
  line(c, skin, ink, 3.5);
  line(c, "M-15 31L-17 39M-16 46L-15 48", "#fff6ad", 4);
  const crown = "M-24 23Q-18 11-3 9Q14 6 25 22L12 19L15 28L2 20L-7 29L-9 19Z";
  shape(c, crown, "#488132");
  line(c, crown, "#37401b", 3);
  line(c, "M-9 15L-2 13L7 15", "#a3ca42", 2.5);
};

export const gardenProducts: Record<string, Painter> = {
  quiabo: icon((c) => {
    place(c, okra, 15, 31, 0.92, -0.65);
    place(c, okra, 40, 11, 1, -0.54);
    place(c, okra, 83, 25, 1, 0.86);
  }),
  maxixe: icon((c) => {
    place(c, gherkin, 19, 14, 0.91, -0.39);
    place(c, gherkin, 83, 22, 1.08, 0.55);
  }),
  "pimenta-malagueta": icon((c) => {
    place(c, pepper, 28, 20, 0.93, -0.19);
    place(c, pepper, 87, 25, 1, 0.27);
    place(c, pepper, 59, 9, 1.04, 0.24);
  }),
  chuchu: icon((c) => place(c, chayote, 66, 13, 1, 0.42)),
  jilo: icon((c) => {
    place(c, eggplant, 31, 11, 0.92, 0.06);
    place(c, eggplant, 78, 20, 1, 0.49);
  }),
};

export function drawYoungGarden(c: Brush, key: string) {
  const vine = key === "chuchu" || key === "maxixe";
  const blade = vine || key === "quiabo" ? vineLeaf : leaf;
  if (vine) {
    stem(c, "M16 80Q45 61 55 77Q71 81 80 58");
    line(c, "M79 60Q94 44 83 45Q76 46 81 51", "#477a31", 2);
    place(c, blade, 31, 72, 0.74, -0.75);
    place(c, blade, 55, 76, 0.87, -0.16);
    place(c, blade, 69, 72, 0.59, 0.87);
    flower(c, 44, 72, 3.5, key === "maxixe" ? "#ffe153" : "#fff7c2", ink);
    return;
  }
  stem(c, "M50 85L48 42");
  place(c, blade, 49, 75, 0.94, -1.04);
  place(c, blade, 51, 67, 0.83, 1.02);
  place(c, blade, 49, 54, 0.71, -0.54);
  flower(c, 54, 41, 4, key === "quiabo" ? "#ffe578" : "#fff8df", "#a14d28");
}

export const gardenPlants: Record<string, Painter> = {
  quiabo: icon((c) => {
    stem(c, "M50 86L49 35M50 73L28 53M50 60L73 46");
    place(c, vineLeaf, 47, 43, 0.92, -1.16);
    place(c, vineLeaf, 51, 39, 0.84, 0.98);
    place(c, vineLeaf, 44, 68, 0.91, -1.95);
    place(c, vineLeaf, 55, 68, 0.92, 1.84);
    place(c, okra, 33, 64, 0.56, 2.8);
    place(c, okra, 64, 57, 0.56, -2.74);
    flower(c, 49, 26, 7.4, "#ffe994", "#8e3525");
    place(c, okra, 52, 80, 0.53, 3.06);
  }),
  maxixe: icon((c) => {
    stem(
      c,
      "M46 83C40 57 9 69 20 39Q28 24 51 45Q72 65 83 36M52 47Q45 20 60 22Q72 23 64 31",
    );
    place(c, vineLeaf, 42, 45, 0.95, -0.59);
    place(c, vineLeaf, 54, 53, 1.13, 0.65);
    place(c, vineLeaf, 46, 71, 0.98, -1.8);
    place(c, vineLeaf, 60, 67, 0.91, 1.73);
    flower(c, 21, 36, 5.5, "#ffdf38", "#cf671c");
    place(c, gherkin, 68, 38, 0.66, -0.32);
    place(c, gherkin, 51, 45, 0.7, 0.57);
    flower(c, 59, 75, 4.5, "#ffdf38", "#cf671c");
  }),
  "pimenta-malagueta": icon((c) => {
    stem(c, "M51 85L50 38M49 73L25 48M51 69L78 43");
    for (const [x, y, a] of [
      [45, 68, -1.93],
      [33, 56, -1.29],
      [48, 50, -0.9],
      [49, 41, 0.21],
      [53, 53, 1],
      [65, 57, 1.3],
      [57, 72, 1.9],
    ])
      place(c, leaf, x, y, 0.94, a);
    place(c, pepper, 29, 53, 0.49, 2.15);
    place(c, pepper, 44, 49, 0.54, 2.59);
    place(c, pepper, 65, 46, 0.49, -2.98);
    place(c, pepper, 70, 61, 0.43, -2.71);
    place(c, pepper, 51, 76, 0.55, 3.12);
    flower(c, 36, 62, 4.1, "#fff6cd", "#c18a1c");
  }),
  chuchu: icon((c) => {
    stem(
      c,
      "M47 85Q41 57 51 26M28 42Q44 13 70 35M56 34C89 32 86 8 74 16Q67 22 75 23",
    );
    place(c, vineLeaf, 49, 35, 0.88, -0.51);
    place(c, vineLeaf, 39, 42, 0.94, -1.25);
    place(c, vineLeaf, 59, 44, 0.94, 1.5);
    place(c, vineLeaf, 52, 78, 1.08, -1.25);
    place(c, chayote, 31, 36, 0.46, 0.21);
    place(c, chayote, 61, 33, 0.64, -0.19);
    flower(c, 46, 39, 3.6, "#fff2a6", "#a7b238");
  }),
  jilo: icon((c) => {
    stem(c, "M48 86L54 28M51 57Q23 20 21 56M52 49Q75 17 77 47");
    place(c, leaf, 49, 48, 1.23, -0.5);
    place(c, leaf, 50, 45, 1.13, 0.61);
    place(c, vineLeaf, 38, 47, 0.83, -1.08);
    place(c, vineLeaf, 58, 45, 0.86, 1.18);
    place(c, leaf, 48, 79, 1.2, -1.31);
    place(c, leaf, 54, 77, 1.18, 1.28);
    place(c, eggplant, 25, 41, 0.52, 0.06);
    place(c, eggplant, 74, 35, 0.54, -0.05);
    place(c, eggplant, 52, 42, 0.65, 0.09);
    flower(c, 42, 31, 5.3, "#fffaef", "#e5a229");
  }),
};
