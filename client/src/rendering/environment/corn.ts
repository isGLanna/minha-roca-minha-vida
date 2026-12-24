import { icon } from "../canvas.ts";
import { line, oval, shape } from "./shapes.ts";
import { earlyFruitScale } from "./trellis.ts";

type Brush = CanvasRenderingContext2D;

function blade(c: Brush, path: string, vein: string, color: string) {
  line(c, path, "#284523", 3.4);
  shape(c, path, color);
  line(c, vein, "#c5de59", 1.7);
}

// A espiga é desenhada em torno da base para não se soltar do caule ao crescer.
function ear(c: Brush, scale: number) {
  c.save();
  c.scale(scale, scale);
  line(
    c,
    "M-2-48Q-6-68 5-65M1-48Q7-67 13-59M-3-46Q-12-63-6-66",
    "#934c1b",
    2.4,
  );
  line(c, "M0-50Q1-64 8-61M3-52Q6-61 12-57", "#fbbb47", 1.6);
  const outline = "M-6-2C-10-16-10-45-5-55Q0-61 5-55C10-44 9-12 6-3Q1 2-6-2Z";
  line(c, outline, "#663615", 3);
  shape(c, outline, "#cc6a13");
  const colors = ["#ffbd16", "#ffeb71", "#ffcc18", "#f89a0b"];
  for (let row = 0; row < 14; row++) {
    const y = -54 + row * 3.8;
    const width = 8.1 - Math.max(0, 5 - row) ** 2 * 0.14;
    for (let col = 0; col < 4; col++) {
      const x = (col - 1.5) * width * 0.5;
      const cy = y - Math.abs(col - 1.5) * 0.7;
      oval(c, x, cy, width * 0.24, 1.8, 0, colors[col]);
      oval(c, x - 0.2, cy - 0.75, width * 0.15, 0.5, 0, "#fff29b");
    }
  }
  blade(
    c,
    "M-1 4Q-14 0-13-24Q-5-18 0-5Q6-24 15-28Q14-5-1 4Z",
    "M0 1Q6-14 12-22",
    "#719a22",
  );
  shape(c, "M-2 2Q-11-6-12-21Q-4-13-2 2Z", "#b5d445");
  c.restore();
}

export const cornProduct = icon((c) => {
  c.translate(23, 86);
  c.rotate(0.58);
  ear(c, 1.45);
});

export function cornPlant(c: Brush, phase: string) {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  if (phase === "growing1" || phase === "growing2") {
    const scale = phase === "growing1" ? 0.48 : 0.8;
    c.translate(50 * (1 - scale), 92 * (1 - scale));
    c.scale(scale, scale);
  }
  line(c, "M50 93Q47 57 50 15", "#34531e", 5);
  line(c, "M49 92Q46 54 49 16", "#b5c94d", 1.9);
  for (const [x, y, side, length] of [
    [49, 42, -1, 0.78],
    [50, 34, 1, 0.63],
    [49, 59, -1, 1],
    [50, 72, 1, 1],
    [50, 85, -1, 0.94],
    [50, 92, 1, 0.8],
  ]) {
    c.save();
    c.translate(x, y);
    c.scale(side * length * 0.77, length);
    blade(
      c,
      "M0 1Q10-31 26-21Q31-17 30-10Q23-27 10-8L0 3Z",
      "M1 0Q13-22 23-21",
      side === 1 ? "#589326" : "#82ae2e",
    );
    c.restore();
  }
  if (phase === "ready" || phase === "early") {
    line(
      c,
      "M50 19L49 4M50 19L43 7M50 19L56 7M50 18L39 12M50 18L59 11",
      "#935c25",
      1.9,
    );
    line(c, "M49 12V4M46 12L43 7M53 12L56 7", "#ffd36d", 1.6);
    c.save();
    c.translate(51, 73);
    c.rotate(0.29);
    c.scale(0.76, 0.76);
    ear(c, phase === "early" ? earlyFruitScale : 1);
    c.restore();
  }
  c.restore();
}
