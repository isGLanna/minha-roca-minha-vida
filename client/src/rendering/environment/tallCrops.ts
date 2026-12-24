import { icon } from "../canvas.ts";
import { cornPlant } from "./corn.ts";
import { line, oval, shape } from "./shapes.ts";
import { earlyFruitScale } from "./trellis.ts";
import { sunflowerHead } from "./vegetables.ts";

type Brush = CanvasRenderingContext2D;
export const cropHeights = new Map([
  ["milho", 96],
  ["trigo", 73],
  ["arroz", 65],
  ["girassol", 88],
]);

function wheatHead(c: Brush, ripe: boolean) {
  line(c, "M0 1V-31", "#956326", 2);
  for (let row = 0; row < 6; row++) {
    for (const side of [-1, 1]) {
      const x = side * (2.9 - row * 0.16),
        y = -4 - row * 4.4;
      line(c, `M${x} ${y}l${side * 3} -10`, "#c5902d", 0.9);
      oval(c, x, y, 2.8, 4.9, side * 0.56, "#995822");
      oval(
        c,
        x,
        y - 0.45,
        2.1,
        4.1,
        side * 0.56,
        ripe ? (side < 0 ? "#ffe683" : "#ffbd30") : "#bad45a",
      );
    }
  }
}

export const wheatBundle = icon((c) => {
  for (const angle of [-0.39, 0, 0.39]) {
    c.save();
    c.translate(50, 90);
    c.rotate(angle);
    line(c, "M0 0V-36", "#b36c23", 4);
    c.translate(0, -33);
    c.scale(1.55, 1.55);
    wheatHead(c, true);
    c.restore();
  }
  line(c, "M37 72L62 69M39 76L60 73", "#893a23", 4);
});

function riceHead(c: Brush, ripe: boolean) {
  line(c, "M0 0Q-2-33-18-18", "#96762d", 2);
  for (let i = 0; i < 6; i++) {
    const x = -2 - i * 3,
      y = -6 - i * 5 + i * i * 0.54;
    oval(c, x, y, 2.4, 4, -0.62, ripe ? "#ffdb6a" : "#a9bf45");
  }
}

function grain(c: Brush, phase: string, rice: boolean) {
  const ripe = phase === "ready";
  const flowering = ripe || phase === "early";
  for (const [dx, rise, angle] of [
    [-5, 6, -0.23],
    [5, 9, 0.24],
    [0, 0, 0],
  ]) {
    c.save();
    c.translate(50 + dx, 92);
    c.rotate(angle);
    line(c, "M0 0V-51", ripe ? "#bd8d2d" : "#79ac34", 3);
    shape(
      c,
      "M0-3Q-3-29-13-48Q-2-41 0-18Q3-38 12-46Q6-33 2-4Z",
      ripe ? "#c5b43e" : "#72ae33",
    );
    if (flowering) {
      c.translate(0, -51 + rise);
      const scale = ripe ? 1 : earlyFruitScale;
      c.scale(scale, scale);
      if (rice) riceHead(c, ripe);
      else wheatHead(c, ripe);
    }
    c.restore();
  }
}

function sunflower(c: Brush, phase: string) {
  line(c, "M50 92Q45 64 50 22", "#427426", 5);
  shape(
    c,
    "M49 64Q29 39 25 53Q26 67 49 64M50 53Q61 33 73 39Q71 56 50 53M50 80Q61 63 73 67Q67 83 50 80",
    "#75a732",
  );
  c.translate(50, 24);
  if (phase === "ready" || phase === "early") {
    const size = phase === "early" ? 0.58 * earlyFruitScale : 0.58;
    c.scale(size, size);
    sunflowerHead(c);
  } else oval(c, 0, 0, 8, 12, 0.2, "#83b635");
}

export function tallPlant(c: Brush, key: string, phase: string) {
  if (key === "milho") return cornPlant(c, phase);
  c.save();
  const height = phase === "growing1" ? 0.38 : phase === "growing2" ? 0.82 : 1;
  c.translate(0, 92 * (1 - height));
  c.scale(1, height);
  if (key === "girassol") sunflower(c, phase);
  else grain(c, phase, key === "arroz");
  c.restore();
}
